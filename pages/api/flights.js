import clientPromise from '../../lib/mongodb.js';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB || 'airline_booking_system');
  const flights = db.collection('flights');

  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { from, to, date, flightId } = req.query;

  try {
    if (flightId) {
      const flight = await flights.findOne({ _id: new ObjectId(flightId) });
      if (!flight) return res.status(404).json({ message: 'Flight not found' });
      return res.status(200).json({ flight: mapFlight(flight) });
    }

    const query = {};
    if (from) query.origin = from;
    if (to) query.destination = to;
    if (date) {
      const searchRange = parseSearchDate(date);
      if (searchRange) {
        query.departure = { $gte: searchRange.startIso, $lt: searchRange.endIso };
      } else {
        query.departureLocalDate = normalizeDate(date);
      }
    }

    const found = await flights.find(query).sort({ departure: 1 }).limit(100).toArray();
    return res.status(200).json({ flights: found.map(mapFlight) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
}

function normalizeDate(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  }
  return value;
}

function parseSearchDate(value) {
  let year;
  let month;
  let day;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    [year, month, day] = value.split('-');
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    [day, month, year] = value.split('/');
  } else {
    return null;
  }

  const startDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), 0, 0, 0));
  const endDate = new Date(startDate);
  endDate.setUTCDate(endDate.getUTCDate() + 1);

  return {
    startIso: startDate.toISOString(),
    endIso: endDate.toISOString(),
  };
}

function mapFlight(flight) {
  return {
    _id: flight._id.toString(),
    flightNumber: flight.flightNumber,
    aircraft: flight.aircraft,
    route: flight.route,
    origin: flight.origin,
    originName: flight.originName,
    originTimezone: flight.originTimezone,
    destination: flight.destination,
    destinationName: flight.destinationName,
    destinationTimezone: flight.destinationTimezone,
    departure: flight.departure,
    departureLocalDate: flight.departureLocalDate,
    departureLocalTime: flight.departureLocalTime,
    arrival: flight.arrival,
    arrivalLocalDate: flight.arrivalLocalDate,
    arrivalLocalTime: flight.arrivalLocalTime,
    capacity: flight.capacity,
    price: flight.price,
    reservedSeats: flight.reservedSeats || 0,
  };
}
