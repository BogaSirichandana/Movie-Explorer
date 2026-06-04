import express from "express";
import cors from "cors";
import { z } from "zod";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ── In-memory data ──────────────────────────────────────────────────────────

let nextId = 12;

const movies = [
  { id: 1,  title: "The Dark Knight",        genre: "Action", rating: 9.0, year: 2008, description: "Batman faces the Joker, a criminal mastermind who plunges Gotham into chaos." },
  { id: 2,  title: "Mad Max: Fury Road",      genre: "Action", rating: 8.1, year: 2015, description: "In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler." },
  { id: 3,  title: "John Wick",               genre: "Action", rating: 7.4, year: 2014, description: "An ex-hitman comes out of retirement to track down the gangsters who killed his dog." },
  { id: 4,  title: "Top Gun: Maverick",       genre: "Action", rating: 8.3, year: 2022, description: "After more than thirty years of service, Pete Mitchell is called to train a new generation of fighter pilots." },
  { id: 5,  title: "The Grand Budapest Hotel",genre: "Comedy", rating: 8.1, year: 2014, description: "A concierge at a famous European hotel and his lobby boy become embroiled in a murder mystery." },
  { id: 6,  title: "Superbad",                genre: "Comedy", rating: 7.6, year: 2007, description: "Two co-dependent high school seniors navigate the chaos of their last night before graduation." },
  { id: 7,  title: "Knives Out",              genre: "Comedy", rating: 7.9, year: 2019, description: "A detective investigates the death of a patriarch of an eccentric, combative family." },
  { id: 8,  title: "The Shawshank Redemption",genre: "Drama",  rating: 9.3, year: 1994, description: "Two imprisoned men bond over years, finding solace and redemption through acts of common decency." },
  { id: 9,  title: "Forrest Gump",            genre: "Drama",  rating: 8.8, year: 1994, description: "The presidencies of Kennedy and Johnson, the Vietnam War, and other events unfold from the perspective of an Alabama man." },
  { id: 10, title: "A Beautiful Mind",        genre: "Drama",  rating: 8.2, year: 2001, description: "After a brilliant mathematician accepts secret work in cryptography, his life takes a turn for the mysterious." },
  { id: 11, title: "Whiplash",                genre: "Drama",  rating: 8.5, year: 2014, description: "A promising young drummer enrolls at a cut-throat music conservatory where his teacher pushes him to extremes." },
];

// ── Validation schemas ───────────────────────────────────────────────────────

const MovieInput = z.object({
  title:       z.string().min(1),
  genre:       z.string().min(1),
  rating:      z.number().min(0).max(10),
  year:        z.number().int().min(1888).max(2100).nullable().optional(),
  description: z.string().nullable().optional(),
});

// ── Routes ───────────────────────────────────────────────────────────────────

app.get("/api/movies/genres", (_req, res) => {
  const genres = [...new Set(movies.map(m => m.genre))].sort();
  res.json(genres);
});

app.get("/api/movies/search", (req, res) => {
  const q = String(req.query.q ?? "").trim();
  if (!q) { res.status(400).json({ error: "Query parameter 'q' is required" }); return; }
  const results = movies.filter(m => m.title.toLowerCase().includes(q.toLowerCase()));
  res.json(results);
});

app.get("/api/movies", (req, res) => {
  const genre = req.query.genre;
  if (genre) {
    res.json(movies.filter(m => m.genre.toLowerCase() === String(genre).toLowerCase()));
    return;
  }
  res.json(movies);
});

app.post("/api/movies", (req, res) => {
  const parsed = MovieInput.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid movie data", details: parsed.error.issues });
    return;
  }
  const movie = { id: ++nextId, ...parsed.data, year: parsed.data.year ?? null, description: parsed.data.description ?? null };
  movies.push(movie);
  res.status(201).json(movie);
});

app.get("/api/healthz", (_req, res) => res.json({ status: "ok" }));

// ── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`Movie Explorer API running at http://localhost:${PORT}`);
});
