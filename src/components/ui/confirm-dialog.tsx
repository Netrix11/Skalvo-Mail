"use client";

import { Button } from "./button";

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "warning" | "primary";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/72 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md border border-white/10 bg-[rgba(7,9,12,0.98)] p-6 shadow-[0_24px_100px_rgba(0,0,0,0.55)]">
        <h2 className="text-xl font-semibold tracking-[-0.035em] text-white">
          {title}
        </h2>
        <p className="mt-3 text-sm leading-7 text-[var(--muted-strong)]">
          {body}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === "primary" ? "primary" : tone}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
