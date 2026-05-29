import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { formatDateTime } from '../lib/flightData';

export default function Book() {
  const router = useRouter();
  const { flightId } = router.query;
  const [flight, setFlight] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    if (!flightId) return;
    fetch(`/api/flights?flightId=${flightId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.flight) setFlight(data.flight);
        else setError('Flight not found.');
      })
      .catch(() => setError('Unable to load flight data.'));
  }, [flightId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!flight) return;

    const formData = new FormData(event.target);
    const customerName = formData.get('customerName');
    const customerEmail = formData.get('customerEmail');
    const passengerCount = Number(formData.get('passengerCount')) || 1;
    const phone = formData.get('phone');

    if (!customerName || !customerEmail) {
      setError('Please provide a name and email to complete the booking.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setStatus('Booking flight…');

    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        flightId,
        customerName,
        customerEmail,
        phone,
        passengerCount,
      }),
    });
    const data = await response.json();
    setIsSubmitting(false);

    if (!response.ok) {
      setError(data.error || 'Unable to create booking.');
      setStatus('');
      return;
    }

    setBooking(data.booking);
    setStatus('Booking confirmed!');
  };

  return (
    <main>
      <header className="page-card">
        <h1>Book a flight</h1>
        <p>Select a scheduled flight and complete your booking details.</p>
      </header>

      {!flight && !error && <div className="page-card"><p>Loading flight details…</p></div>}
      {error && <div className="page-card notice"><p>{error}</p></div>}

      {flight && !booking && (
        <section className="page-card" style={{ marginTop: '1.5rem' }}>
          <div className="card">
            <h2>{flight.flightNumber} · {flight.aircraft}</h2>
            <p><strong>Route:</strong> {flight.originName} ({flight.origin}) → {flight.destinationName} ({flight.destination})</p>
            <p><strong>Departure:</strong> {flight.departureLocalDate} {flight.departureLocalTime}</p>
            <p><strong>Arrival:</strong> {flight.arrivalLocalDate} {flight.arrivalLocalTime}</p>
            <p><strong>Price per passenger:</strong> NZD ${flight.price}</p>
            <p><strong>Seats available:</strong> {flight.capacity - flight.reservedSeats}</p>
          </div>

          <form onSubmit={handleSubmit} className="grid" style={{ marginTop: '1.5rem' }}>
            <div className="field-group">
              <label htmlFor="customerName">Full name</label>
              <input id="customerName" name="customerName" type="text" placeholder="Jane Doe" required />
            </div>
            <div className="field-group">
              <label htmlFor="customerEmail">Email</label>
              <input id="customerEmail" name="customerEmail" type="email" placeholder="jane@example.com" required />
            </div>
            <div className="field-group">
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" type="tel" placeholder="021 123 4567" />
            </div>
            <div className="field-group">
              <label htmlFor="passengerCount">Passengers</label>
              <input id="passengerCount" name="passengerCount" type="number" min="1" max={flight.capacity - flight.reservedSeats} defaultValue="1" />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="button" disabled={isSubmitting}>{isSubmitting ? 'Booking…' : 'Confirm booking'}</button>
            </div>
          </form>
          {status && <p className="footer-note">{status}</p>}
        </section>
      )}

      {booking && (
        <section className="page-card" style={{ marginTop: '1.5rem' }}>
          <h2>Booking invoice</h2>
          <p><strong>Booking reference:</strong> {booking.bookingReference}</p>
          <p><strong>Passenger:</strong> {booking.customerName}</p>
          <p><strong>Email:</strong> {booking.customerEmail}</p>
          <p><strong>Phone:</strong> {booking.phone}</p>
          <p><strong>Flight:</strong> {flight.flightNumber} · {flight.route}</p>
          <p><strong>Route:</strong> {flight.originName} → {flight.destinationName}</p>
          <p><strong>Departure:</strong> {formatDateTime(flight.departure, flight.originTimezone)}</p>
          <p><strong>Arrival:</strong> {formatDateTime(flight.arrival, flight.destinationTimezone)}</p>
          <p><strong>Passengers:</strong> {booking.passengerCount}</p>
          <p><strong>Total paid:</strong> NZD ${booking.totalPrice}</p>
          <div style={{ marginTop: '1.5rem' }}>
            <Link href="/bookings" className="button secondary">View your bookings</Link>
          </div>
        </section>
      )}
    </main>
  );
}
