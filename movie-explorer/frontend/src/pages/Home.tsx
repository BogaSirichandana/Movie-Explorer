import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchMovies, searchMovies, fetchGenres, moviesKey, searchKey, genresKey } from "../api";
import { useDebounce } from "../hooks/use-debounce";
import { MovieCard } from "../components/MovieCard";
import { AddMovieModal } from "../components/AddMovieModal";
import { Search, Film, Clapperboard, MonitorPlay } from "lucide-react";

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [activeFilter, setActiveFilter] = useState("All");

  const isSearching = debouncedSearch.length > 0;

  const { data: genres = ["Action", "Comedy", "Drama"] } = useQuery({
    queryKey: genresKey(),
    queryFn: fetchGenres,
  });

  const { data: allMovies, isLoading: isMoviesLoading } = useQuery({
    queryKey: moviesKey(activeFilter === "All" ? undefined : activeFilter),
    queryFn: () => fetchMovies(activeFilter === "All" ? undefined : activeFilter),
    enabled: !isSearching,
  });

  const { data: searchResults, isLoading: isSearchLoading } = useQuery({
    queryKey: searchKey(debouncedSearch),
    queryFn: () => searchMovies(debouncedSearch),
    enabled: isSearching,
  });

  const displayedMovies = isSearching ? searchResults : allMovies;
  const isLoading = isSearching ? isSearchLoading : isMoviesLoading;

  const moviesByGenre = useMemo(() => {
    if (!displayedMovies) return {} as Record<string, typeof displayedMovies>;
    const grouped: Record<string, NonNullable<typeof displayedMovies>> = {};
    genres.forEach(g => { grouped[g] = []; });
    displayedMovies.forEach(m => {
      if (!grouped[m.genre]) grouped[m.genre] = [];
      grouped[m.genre].push(m);
    });
    return grouped;
  }, [displayedMovies, genres]);

  const btnCls = (active: boolean) =>
    `px-5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${
      active
        ? "bg-red-600 text-white border-red-600 shadow-md shadow-red-600/20"
        : "bg-transparent text-gray-400 border-white/10 hover:text-white hover:border-white/25"
    }`;

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* Header */}
      <header className="pt-10 pb-6 px-6 lg:px-12 border-b border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto flex flex-col gap-5">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/30">
                <Film className="text-white w-5 h-5" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-white" style={{ fontFamily: "Georgia, serif" }}>
                  Cinémathèque
                </h1>
                <p className="text-xs text-gray-500 tracking-widest uppercase mt-0.5">Your personal collection</p>
              </div>
            </div>

            {/* Search + Add */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-72 lg:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  placeholder="Search titles..."
                  className="w-full pl-9 pr-4 py-2 rounded-full bg-white/5 border border-white/10 text-white text-sm outline-none focus:ring-2 focus:ring-red-500/40 placeholder:text-gray-500 transition"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  data-testid="input-search"
                />
              </div>
              <AddMovieModal />
            </div>
          </div>

          {/* Filter buttons */}
          {!isSearching && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button className={btnCls(activeFilter === "All")} onClick={() => setActiveFilter("All")} data-testid="filter-all">All</button>
              {genres.map(g => (
                <button key={g} className={btnCls(activeFilter === g)} onClick={() => setActiveFilter(g)} data-testid={`filter-${g.toLowerCase()}`}>{g}</button>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
        {isLoading ? (
          <div className="space-y-10">
            {[1, 2].map(i => (
              <div key={i} className="space-y-5">
                <div className="h-8 w-44 rounded-lg bg-white/5 animate-pulse" />
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  {[1,2,3,4,5].map(j => <div key={j} className="aspect-[2/3] rounded-xl bg-white/5 animate-pulse" />)}
                </div>
              </div>
            ))}
          </div>

        ) : isSearching ? (
          <div className="space-y-6">
            <h2 className="text-lg font-medium text-gray-300">
              Results for <span className="text-white font-bold">"{searchQuery}"</span>
            </h2>
            {displayedMovies && displayedMovies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {displayedMovies.map(m => <MovieCard key={m.id} movie={m} />)}
              </div>
            ) : <EmptyState icon={<Search className="w-10 h-10 opacity-20" />} title="No movies found" desc="Try a different search term" />}
          </div>

        ) : activeFilter !== "All" ? (
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <Clapperboard className="w-5 h-5 text-red-500" />
              <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "Georgia, serif" }}>{activeFilter} Movies</h2>
            </div>
            {displayedMovies && displayedMovies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {displayedMovies.map(m => <MovieCard key={m.id} movie={m} />)}
              </div>
            ) : <EmptyState icon={<MonitorPlay className="w-10 h-10 opacity-20" />} title={`No ${activeFilter} movies`} desc="Add some movies to this genre." />}
          </div>

        ) : (
          <div className="space-y-14">
            {genres.map((genre, idx) => {
              const gMovies = moviesByGenre[genre] ?? [];
              if (gMovies.length === 0) return null;
              return (
                <section key={genre} className="space-y-5 animate-fade-in" style={{ animationDelay: `${idx * 80}ms` }}>
                  <div className="flex items-center justify-between group cursor-pointer" onClick={() => setActiveFilter(genre)}>
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-6 bg-red-600 rounded-full" />
                      <h2 className="text-2xl font-bold text-white group-hover:text-red-400 transition-colors" style={{ fontFamily: "Georgia, serif" }}>{genre}</h2>
                    </div>
                    <button className="text-sm text-gray-500 group-hover:text-white transition opacity-0 group-hover:opacity-100">View all</button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {gMovies.slice(0, 5).map(m => <MovieCard key={m.id} movie={m} />)}
                  </div>
                </section>
              );
            })}
            {(!displayedMovies || displayedMovies.length === 0) && (
              <EmptyState icon={<Film className="w-10 h-10 opacity-20" />} title="Collection is empty" desc="Start by adding your favorite movies." />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.02]">
      <div className="bg-white/5 w-20 h-20 rounded-full flex items-center justify-center mb-5">{icon}</div>
      <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "Georgia, serif" }}>{title}</h3>
      <p className="text-gray-400 max-w-md text-sm">{desc}</p>
    </div>
  );
}
