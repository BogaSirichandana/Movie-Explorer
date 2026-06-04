export interface Movie {
  id: number;
  title: string;
  genre: string;
  rating: number;
  year?: number | null;
  description?: string | null;
}

export interface MovieInput {
  title: string;
  genre: string;
  rating: number;
  year?: number | null;
  description?: string | null;
}

const BASE = "/api";

export async function fetchMovies(genre?: string): Promise<Movie[]> {
  const url = genre ? `${BASE}/movies?genre=${encodeURIComponent(genre)}` : `${BASE}/movies`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch movies");
  return res.json();
}

export async function searchMovies(q: string): Promise<Movie[]> {
  const res = await fetch(`${BASE}/movies/search?q=${encodeURIComponent(q)}`);
  if (!res.ok) throw new Error("Failed to search movies");
  return res.json();
}

export async function fetchGenres(): Promise<string[]> {
  const res = await fetch(`${BASE}/movies/genres`);
  if (!res.ok) throw new Error("Failed to fetch genres");
  return res.json();
}

export async function addMovie(data: MovieInput): Promise<Movie> {
  const res = await fetch(`${BASE}/movies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to add movie");
  return res.json();
}

// TanStack Query keys
export const moviesKey = (genre?: string) => ["movies", genre ?? "all"] as const;
export const searchKey  = (q: string)     => ["movies", "search", q]    as const;
export const genresKey  = ()              => ["genres"]                  as const;
