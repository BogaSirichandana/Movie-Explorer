import { useState } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { addMovie, moviesKey } from "../api";
import { useToast } from "../hooks/use-toast";
import { Plus, X, Loader2 } from "lucide-react";
import { cn } from "../lib/utils";

const GENRES = ["Action", "Comedy", "Drama"];

interface FormState {
  title: string;
  genre: string;
  rating: string;
  year: string;
  description: string;
}

const empty: FormState = { title: "", genre: "Action", rating: "7", year: "", description: "" };

export function AddMovieModal() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const { toast } = useToast();
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: addMovie,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: moviesKey() });
      toast({ title: "Movie added", description: "Successfully added to your collection." });
      setOpen(false);
      setForm(empty);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add movie. Please try again.", variant: "destructive" });
    },
  });

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.title.trim()) e.title = "Title is required";
    const r = parseFloat(form.rating);
    if (isNaN(r) || r < 0 || r > 10) e.rating = "Rating must be 0–10";
    if (form.year && (isNaN(Number(form.year)) || Number(form.year) < 1888)) e.year = "Enter a valid year";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    mutation.mutate({
      title: form.title.trim(),
      genre: form.genre,
      rating: parseFloat(form.rating),
      year: form.year ? parseInt(form.year) : null,
      description: form.description.trim() || null,
    });
  };

  const field = (label: string, name: keyof FormState, input: React.ReactNode) => (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-300">{label}</label>
      {input}
      {errors[name] && <p className="text-xs text-red-400">{errors[name]}</p>}
    </div>
  );

  const inputCls = cn("w-full rounded-lg bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500/50 placeholder:text-gray-500 transition");

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-lg hover:shadow-red-600/30 transition-all"
        data-testid="button-add-movie"
      >
        <Plus className="w-4 h-4" />
        Add Movie
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative z-10 bg-[hsl(228,10%,10%)] border border-white/10 rounded-2xl shadow-2xl w-full max-w-[420px] p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-bold text-white" style={{ fontFamily: "Georgia, serif" }}>Add to Collection</h2>
                <p className="text-sm text-gray-400 mt-0.5">Save a new movie to your personal theater.</p>
              </div>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-white transition p-1 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {field("Title", "title",
                <input className={inputCls} placeholder="Inception" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} data-testid="input-title" />
              )}

              <div className="grid grid-cols-2 gap-4">
                {field("Genre", "genre",
                  <select className={inputCls} value={form.genre} onChange={e => setForm(f => ({ ...f, genre: e.target.value }))} data-testid="select-genre">
                    {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                )}
                {field("Rating (0–10)", "rating",
                  <input className={inputCls} type="number" step="0.1" min="0" max="10" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: e.target.value }))} data-testid="input-rating" />
                )}
              </div>

              {field("Year (optional)", "year",
                <input className={inputCls} type="number" placeholder="2010" value={form.year} onChange={e => setForm(f => ({ ...f, year: e.target.value }))} data-testid="input-year" />
              )}

              {field("Description (optional)", "description",
                <textarea className={cn(inputCls, "resize-none min-h-[80px]")} placeholder="A brief synopsis..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} data-testid="input-description" />
              )}

              <button
                type="submit"
                disabled={mutation.isPending}
                className="w-full mt-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition"
                data-testid="button-submit-movie"
              >
                {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Movie"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
