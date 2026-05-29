import clientPromise from '../../lib/mongodb.js';
import { generateFlightSchedule } from '../../lib/flightData.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || 'airline_booking_system');
    const flights = db.collection('flights');
    const bookings = db.collection('bookings');

    await flights.deleteMany({});
    await bookings.deleteMany({});

    const schedule = generateFlightSchedule({ weeks: 8 });
    await flights.insertMany(schedule);

    return res.status(200).json({ message: 'Seed complete', inserted: schedule.length });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
}
