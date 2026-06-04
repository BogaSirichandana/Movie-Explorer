import { useState, useCallback } from "react";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}

let listeners: Array<(toasts: Toast[]) => void> = [];
let toasts: Toast[] = [];

function dispatch(toast: Toast) {
  toasts = [...toasts, toast];
  listeners.forEach(l => l(toasts));
  setTimeout(() => {
    toasts = toasts.filter(t => t.id !== toast.id);
    listeners.forEach(l => l(toasts));
  }, 4000);
}

export function useToast() {
  const [state, setState] = useState<Toast[]>(toasts);

  const subscribe = useCallback((listener: (t: Toast[]) => void) => {
    listeners = [...listeners, listener];
    return () => { listeners = listeners.filter(l => l !== listener); };
  }, []);

  useState(() => {
    const unsub = subscribe(setState);
    return unsub;
  });

  return {
    toasts: state,
    toast: ({ title, description, variant }: Omit<Toast, "id">) => {
      dispatch({ id: Math.random().toString(36).slice(2), title, description, variant });
    },
  };
}
