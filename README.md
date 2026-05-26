# API Server for Lunch Buddies

A TypeScript, Express, Prisma, and SQLite API for scheduling random lunch buddies.

## Requirements

- Node.js 20+
- npm

## Setup

```bash
npm install
cp .env.example .env
npm run db:init
npm run db:seed
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp .env.example .env`.

The API runs on `http://localhost:3000` by default.

To clear demo data and reseed the 10 default users:

```bash
npm run db:reset
```

## Authentication Headers

Authentication is expected to happen in a reverse proxy. Every application request should include:

```http
USER_NAME: Alice Johnson
USER_EMAIL: alice.johnson@megacorp.test
```

## API

```http
GET /health
GET /users
GET /bookings
POST /bookings
DELETE /bookings/:id
```

Create a booking:

```http
POST /bookings
Content-Type: application/json
USER_NAME: Alice Johnson
USER_EMAIL: alice.johnson@megacorp.test

{
  "date": "2026-05-25"
}
```

Bookings are date-only. A user cannot have more than one active lunch buddy booking on the same date.
