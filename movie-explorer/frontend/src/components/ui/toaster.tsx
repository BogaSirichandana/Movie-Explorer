import { useToast } from "../../hooks/use-toast";
import { cn } from "../../lib/utils";

export function Toaster() {
  const { toasts } = useToast();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(t => (
        <div
          key={t.id}
          className={cn(
            "rounded-xl border px-4 py-3 shadow-xl text-sm max-w-xs animate-fade-in",
            t.variant === "destructive"
              ? "bg-destructive text-destructive-foreground border-red-700"
              : "bg-card text-foreground border-border"
          )}
        >
          <p className="font-semibold">{t.title}</p>
          {t.description && <p className="mt-0.5 opacity-80">{t.description}</p>}
        </div>
      ))}
    </div>
  );
}
