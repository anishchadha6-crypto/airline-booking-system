import clientPromise from '../../lib/mongodb.js';
import { ObjectId } from 'mongodb';

function generateReference() {
  return `DF${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
}

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB || 'airline_booking_system');
  const bookings = db.collection('bookings');
  const flights = db.collection('flights');

  try {
    if (req.method === 'GET') {
      const { email, ref } = req.query;
      if (ref) {
        const booking = await bookings.findOne({ bookingReference: ref });
        if (!booking) return res.status(404).json({ error: 'Booking not found.' });
        const flight = await flights.findOne({ _id: booking.flightId });
        return res.status(200).json({ booking: mapBooking(booking, flight) });
      }
      if (!email) {
        return res.status(400).json({ error: 'Email query is required.' });
      }
      const found = await bookings.find({ customerEmail: email.toLowerCase() }).sort({ createdAt: -1 }).toArray();
      const flightsById = await flights.find({ _id: { $in: found.map((booking) => booking.flightId) } }).toArray();
      const flightMap = Object.fromEntries(flightsById.map((flight) => [flight._id.toString(), flight]));
      return res.status(200).json({ bookings: found.map((booking) => mapBooking(booking, flightMap[booking.flightId.toString()])) });
    }

    if (req.method === 'POST') {
      const { flightId, customerName, customerEmail, phone, passengerCount = 1 } = req.body;
      if (!flightId || !customerName || !customerEmail) {
        return res.status(400).json({ error: 'Flight ID, customer name, and email are required.' });
      }

      const flightObjectId = new ObjectId(flightId);
      const flight = await flights.findOne({ _id: flightObjectId });
      if (!flight) return res.status(404).json({ error: 'Flight not found.' });

      const availableSeats = (flight.capacity || 0) - (flight.reservedSeats || 0);
      if (availableSeats < passengerCount) {
        return res.status(400).json({ error: 'Not enough seats available on this flight.' });
      }

      const bookingReference = generateReference();
      const totalPrice = flight.price * passengerCount;
      const inserted = await bookings.insertOne({
        flightId: flightObjectId,
        customerName,
        customerEmail: customerEmail.toLowerCase(),
        phone: phone || '',
        passengerCount,
        totalPrice,
        bookingReference,
        createdAt: new Date(),
      });

      await flights.updateOne(
        { _id: flightObjectId, reservedSeats: { $lte: flight.capacity - passengerCount } },
        { $inc: { reservedSeats: passengerCount } }
      );

      return res.status(201).json({ booking: {
        _id: inserted.insertedId.toString(),
        bookingReference,
        customerName,
        customerEmail: customerEmail.toLowerCase(),
        phone: phone || '',
        passengerCount,
        totalPrice,
        flightId,
      }});
    }

    if (req.method === 'DELETE') {
      const { ref } = req.query;
      if (!ref) {
        return res.status(400).json({ error: 'Booking reference is required.' });
      }
      const booking = await bookings.findOne({ bookingReference: ref });
      if (!booking) {
        return res.status(404).json({ error: 'Booking not found.' });
      }
      await bookings.deleteOne({ _id: booking._id });
      await flights.updateOne({ _id: booking.flightId }, { $inc: { reservedSeats: -booking.passengerCount } });
      return res.status(200).json({ message: 'Booking cancelled.' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
}

function mapBooking(booking, flight) {
  return {
    _id: booking._id.toString(),
    bookingReference: booking.bookingReference,
    customerName: booking.customerName,
    customerEmail: booking.customerEmail,
    phone: booking.phone,
    passengerCount: booking.passengerCount,
    totalPrice: booking.totalPrice,
    flight: flight ? {
      flightNumber: flight.flightNumber,
      route: flight.route,
      departureLocalDate: flight.departureLocalDate,
      departureLocalTime: flight.departureLocalTime,
      originTimezone: flight.originTimezone,
      destinationTimezone: flight.destinationTimezone,
    } : null,
  };
}
