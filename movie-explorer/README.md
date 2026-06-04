# Genre-Based Movie Explorer

A cinematic movie browsing app where films are organised by genre — like a mini personal Netflix.

## Quick Start

You need **Node.js 18+** and **npm** (or pnpm/yarn) installed.

### 1. Start the Backend

```bash
cd backend
npm install
npm start
```

The API will be available at http://localhost:5000

### 2. Start the Frontend (in a new terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Features

- Movies grouped by genre (Action, Comedy, Drama)
- Filter by genre with one click
- Live search by title
- Add new movies via modal form
- 11 preloaded movies across all 3 genres

## API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/movies | All movies (optional `?genre=` filter) |
| GET | /api/movies/search?q= | Search by title |
| GET | /api/movies/genres | List of genres |
| POST | /api/movies | Add a new movie |

## Tech Stack

- **Frontend**: React 18, Vite, TanStack Query, shadcn/ui, Tailwind CSS
- **Backend**: Node.js, Express 5, Zod validation, in-memory data (no database)
