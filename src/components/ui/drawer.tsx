"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export function Drawer({
  open,
  title,
  description,
  children,
  onClose,
}: {
  open: boolean;
  title: string;
  description?: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40">
      <button
        type="button"
        aria-label="Close drawer"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <aside
        className={cn(
          "absolute right-0 top-0 h-full w-full max-w-2xl border-l border-white/10 bg-[rgba(5,7,10,0.98)] p-6 shadow-[0_0_120px_rgba(0,0,0,0.65)]",
          "animate-[drawer-in_260ms_cubic-bezier(0.22,1,0.36,1)]",
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-white">
              {title}
            </h2>
            {description && (
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                {description}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="h-[calc(100%-92px)] overflow-y-auto py-6 pr-2">
          {children}
        </div>
      </aside>
    </div>
  );
}
