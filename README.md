# Appointment App

A Next.js appointment management application with a json-server backend.

## Setup

```bash
npm install
```

## Seed Data

Generate sample appointment data:

```bash
npm run generate-db
```

This creates `db.json` with 120 appointments spanning 30 days past to 30 days future.

## Run API Server

Start the json-server backend on port 3001:

```bash
npm run server
```

Or generate fresh data and start the server:

```bash
npm run server:fresh
```

## Run Frontend

Start the Next.js development server on port 3000:

```bash
npm run dev
```

## Development

Run both servers simultaneously:

1. Terminal 1: `npm run server`
2. Terminal 2: `npm run dev`

Then open [http://localhost:3000](http://localhost:3000)
