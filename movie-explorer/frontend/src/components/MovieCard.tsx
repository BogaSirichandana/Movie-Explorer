import { Star, Calendar, Film } from "lucide-react";
import type { Movie } from "../api";
import { cn } from "../lib/utils";

export function MovieCard({ movie }: { movie: Movie }) {
  const getGradient = (title: string) => {
    let hash = 0;
    for (let i = 0; i < title.length; i++) {
      hash = title.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h1 = Math.abs(hash) % 360;
    const h2 = Math.abs(hash * 2) % 360;
    return `linear-gradient(135deg, hsl(${h1},60%,20%), hsl(${h2},60%,10%))`;
  };

  return (
    <div
      className="group relative overflow-hidden rounded-xl bg-card border border-border shadow-md transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:-translate-y-1 cursor-pointer"
      data-testid={`card-movie-${movie.id}`}
    >
      <div className="w-full aspect-[2/3] relative flex items-center justify-center p-6" style={{ background: getGradient(movie.title) }}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        <span className="relative z-10 text-3xl font-bold text-white/30 group-hover:text-white/70 transition-opacity duration-500 drop-shadow-lg text-center tracking-tight leading-tight select-none">
          {movie.title.split(" ").map(w => w[0]).join("")}
        </span>

        <div className="absolute top-3 right-3 z-20 bg-black/70 backdrop-blur-md px-2 py-1 rounded-md flex items-center gap-1 border border-white/10 shadow-sm">
          <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
          <span className="text-xs font-bold text-white">{movie.rating.toFixed(1)}</span>
        </div>

        <div className="absolute top-3 left-3 z-20">
          <span className={cn(
            "text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-md",
            "bg-red-600/90 text-white shadow-sm backdrop-blur-md"
          )}>
            {movie.genre}
          </span>
        </div>
      </div>

      <div className="p-4 absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black via-black/95 to-transparent pt-12 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
        <h4 className="text-base font-bold text-white leading-tight line-clamp-1 mb-1 group-hover:text-red-400 transition-colors">
          {movie.title}
        </h4>
        <div className="flex items-center gap-3 text-xs text-gray-400">
          {movie.year && (
            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{movie.year}</span>
          )}
          <span className="flex items-center gap-1"><Film className="w-3 h-3" />{movie.genre}</span>
        </div>
        {movie.description && (
          <p className="mt-2 text-xs text-gray-400 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
            {movie.description}
          </p>
        )}
      </div>
    </div>
  );
}
