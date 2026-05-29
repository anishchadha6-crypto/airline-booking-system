import { useState } from 'react';

export default function Bookings() {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const loadBookings = async (event) => {
    event.preventDefault();
    if (!email) {
      setStatus('Please enter your email address.');
      return;
    }
    setLoading(true);
    setStatus('');
    const response = await fetch(`/api/bookings?email=${encodeURIComponent(email)}`);
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setStatus(data.error || 'Unable to fetch bookings.');
      setBookings([]);
      return;
    }
    setBookings(data.bookings || []);
    setStatus(data.bookings.length ? '' : 'No bookings found for that email.');
  };

  const cancelBooking = async (bookingReference) => {
    if (!confirm('Cancel this booking?')) {
      return;
    }
    const response = await fetch(`/api/bookings?ref=${encodeURIComponent(bookingReference)}`, {
      method: 'DELETE',
    });
    const data = await response.json();
    if (!response.ok) {
      setStatus(data.error || 'Unable to cancel booking.');
      return;
    }
    setBookings((current) => current.filter((booking) => booking.bookingReference !== bookingReference));
    setStatus('Booking cancelled successfully.');
  };

  return (
    <main>
      <header className="page-card">
        <h1>Your bookings</h1>
        <p>Enter the email used for booking to view scheduled flights and cancel a reservation.</p>
      </header>

      <section className="page-card" style={{ marginTop: '1.5rem' }}>
        <form onSubmit={loadBookings} className="grid">
          <div>
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="jane@example.com" required />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="button">Find bookings</button>
          </div>
        </form>
        {status && <p className="footer-note">{status}</p>}
      </section>

      {loading && <div className="page-card"><p>Loading your bookings…</p></div>}
      {!loading && bookings.length > 0 && (
        <section className="page-card" style={{ marginTop: '1.5rem' }}>
          <h2>Active bookings</h2>
          <table className="table-list">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Flight</th>
                <th>Departure</th>
                <th>Passengers</th>
                <th>Total</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.bookingReference}>
                  <td>{booking.bookingReference}</td>
                  <td>{booking.flight.flightNumber} · {booking.flight.route}</td>
                  <td>{booking.flight.departureLocalDate} {booking.flight.departureLocalTime}</td>
                  <td>{booking.passengerCount}</td>
                  <td>NZD ${booking.totalPrice}</td>
                  <td>
                    <button type="button" className="button secondary" onClick={() => cancelBooking(booking.bookingReference)}>Cancel</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}
