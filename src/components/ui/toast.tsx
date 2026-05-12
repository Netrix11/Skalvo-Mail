"use client";

import { X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { cn } from "@/lib/cn";

type ToastTone = "info" | "success" | "warning" | "danger";

type Toast = {
  id: string;
  title: string;
  body?: string;
  tone: ToastTone;
};

type ToastInput = Omit<Toast, "id">;

const ToastContext = createContext<{
  push: (toast: ToastInput) => void;
} | null>(null);

const toneClasses: Record<ToastTone, string> = {
  info: "border-[rgba(14,165,233,0.32)] bg-[rgba(7,15,22,0.96)]",
  success: "border-emerald-500/32 bg-[rgba(5,18,13,0.96)]",
  warning: "border-yellow-500/32 bg-[rgba(22,18,7,0.96)]",
  danger: "border-red-500/32 bg-[rgba(22,7,9,0.96)]",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (toast: ToastInput) => {
      const id = crypto.randomUUID();
      setToasts((current) => [{ ...toast, id }, ...current].slice(0, 4));
      window.setTimeout(() => remove(id), 5200);
    },
    [remove],
  );

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-5 top-5 z-50 flex w-[min(420px,calc(100vw-2.5rem))] flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto border p-4 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl animate-[toast-in_220ms_ease-out]",
              toneClasses[toast.tone],
            )}
          >
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">
                  {toast.title}
                </p>
                {toast.body && (
                  <p className="mt-1 text-sm leading-6 text-[var(--muted-strong)]">
                    {toast.body}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => remove(toast.id)}
                className="text-white/45 transition hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return context;
}
