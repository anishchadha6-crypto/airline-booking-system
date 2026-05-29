# Airline Booking System

A Next.js web application for a fictitious airline operating out of Dairy Flat Airport.

## Features

- Landing page with search options
- Flight search by route and date
- Booking creation with invoice summary
- Booking cancellation
- Fetch bookings by customer email
- MongoDB Atlas backend with seeded scheduled flights

## Setup

1. Copy `.env.example` to `.env.local`
2. Set `MONGODB_URI` to your MongoDB Atlas connection string
3. Run `npm install`
4. Run `npm run dev`
5. Visit `http://localhost:3000`

## Seed data

Visit `/api/seed` to populate the database with scheduled flights and an empty booking collection.
