import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { airportOptions, routeLabels, formatDateTime } from '../lib/flightData';

function buildQuery(params) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  return query.toString();
}

export default function Search() {
  const router = useRouter();
  const { from = 'NZNE', to = 'YSSY', date = '' } = router.query;
  const [formData, setFormData] = useState({ from, to, date });
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (router.isReady && date) {
      setFormData({ from, to, date });
      fetchFlights({ from, to, date });
    }
  }, [router.isReady, from, to, date]);

  async function fetchFlights(params) {
    if (!params.date || !params.from || !params.to) {
      setFlights([]);
      setMessage('Please enter a route and a departure date.');
      return;
    }
    if (params.from === params.to) {
      setFlights([]);
      setMessage('Origin and destination cannot be the same.');
      return;
    }
    setLoading(true);
    setMessage('');
    const query = buildQuery(params);
    const response = await fetch(`/api/flights?${query}`);
    const data = await response.json();
    setFlights(data.flights || []);
    setMessage(data.flights?.length ? '' : 'No flights found for this route and date.');
    setLoading(false);
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const next = {
      from: form.get('from'),
      to: form.get('to'),
      date: form.get('date'),
    };
    router.push(`/search?from=${encodeURIComponent(next.from)}&to=${encodeURIComponent(next.to)}&date=${encodeURIComponent(next.date)}`);
  };

  return (
    <main>
      <header className="page-card">
        <h1>Flight search</h1>
        <p>Search for scheduled flights from Dairy Flat or return services back to Dairy Flat.</p>
      </header>

      <section className="page-card" style={{ marginTop: '1.5rem' }}>
        <form onSubmit={handleSubmit} className="grid">
          <div>
            <label htmlFor="from">From</label>
            <select id="from" name="from" value={formData.from} onChange={(e) => setFormData({ ...formData, from: e.target.value })}>
              {airportOptions.map((airport) => (
                <option key={airport.code} value={airport.code}>{airport.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="to">To</label>
            <select id="to" name="to" value={formData.to} onChange={(e) => setFormData({ ...formData, to: e.target.value })}>
              {airportOptions.map((airport) => (
                <option key={airport.code} value={airport.code}>{airport.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="date">Date</label>
            <input id="date" name="date" type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="button">Search</button>
          </div>
        </form>
      </section>

      <section className="page-card" style={{ marginTop: '1.5rem' }}>
        <h2>Search results</h2>
        {loading && <p className="footer-note">Loading flights…</p>}
        {message && <p className="footer-note">{message}</p>}
        {!loading && flights.length > 0 && (
          <div className="grid">
            {flights.map((flight) => (
              <div key={flight._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div>
                    <strong>{flight.flightNumber}</strong>
                    <p>{flight.aircraft}</p>
                  </div>
                  <span>{routeLabels[flight.origin]} → {routeLabels[flight.destination]}</span>
                </div>
                <p><strong>Departure:</strong> {flight.departureLocalDate} {flight.departureLocalTime} ({flight.originTimezone})</p>
                <p><strong>Arrival:</strong> {flight.arrivalLocalDate} {flight.arrivalLocalTime} ({flight.destinationTimezone})</p>
                <p><strong>Seats left:</strong> {flight.capacity - flight.reservedSeats}</p>
                <p><strong>Price:</strong> NZD ${flight.price}</p>
                <Link href={`/book?flightId=${flight._id}`} className="button">Book this flight</Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
