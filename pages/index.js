import Link from 'next/link';
import { airportOptions } from '../lib/flightData';

const featuredDestinations = [
  { code: 'YSSY', label: 'Sydney' },
  { code: 'NZRO', label: 'Rotorua' },
  { code: 'NZGB', label: 'Claris' },
  { code: 'NZCI', label: 'Tuuta' },
  { code: 'NZTL', label: 'Lake Tekapo' },
];

export default function Home() {
  return (
    <main>
      <header className="page-card">
        <h1>SkyLink Dairy Flat</h1>
        <p className="footer-note">
          A simple online booking system for a boutique regional airline operating from Dairy Flat Airport.
        </p>
        <div className="grid" style={{ marginTop: '1.75rem' }}>
          <div className="card">
            <h2>Search flights</h2>
            <p>Find scheduled services between Dairy Flat and the destination airports.</p>
            <Link href="/search" className="button">Search flights</Link>
          </div>
          <div className="card">
            <h2>Manage bookings</h2>
            <p>Lookup your bookings by email and cancel if needed.</p>
            <Link href="/bookings" className="button secondary">View bookings</Link>
          </div>
        </div>
      </header>

      <section className="page-card" style={{ marginTop: '2rem' }}>
        <h2>Routes from Dairy Flat</h2>
        <p>Scheduled services to Sydney, Rotorua, Claris, Tuuta and Lake Tekapo. Flights roll weekly and operate on real calendar dates.</p>
        <div className="inline-grid" style={{ marginTop: '1rem' }}>
          {featuredDestinations.map((destination) => (
            <div key={destination.code} className="card">
              <strong>{destination.label}</strong>
              <p>{destination.code}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="page-card" style={{ marginTop: '2rem' }}>
        <h2>How it works</h2>
        <ul>
          <li>Search for a flight by origin, destination, and date.</li>
          <li>Choose a scheduled service and provide passenger details.</li>
          <li>Receive a unique booking reference and invoice summary.</li>
          <li>Check your bookings and cancel if needed.</li>
        </ul>
      </section>

      <section className="page-card" style={{ marginTop: '2rem' }}>
        <h2>Quick flight search</h2>
        <form action="/search" method="get" className="field-group">
          <div>
            <label htmlFor="from">From</label>
            <select id="from" name="from" defaultValue="NZNE">
              {airportOptions.map((airport) => (
                <option key={airport.code} value={airport.code}>{airport.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="to">To</label>
            <select id="to" name="to" defaultValue="YSSY">
              {airportOptions.map((airport) => (
                <option key={airport.code} value={airport.code}>{airport.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="date">Date</label>
            <input id="date" name="date" type="date" required />
          </div>
          <div style={{ alignSelf: 'end' }}>
            <button type="submit" className="button">Find flights</button>
          </div>
        </form>
      </section>
    </main>
  );
}
