"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

export type ChartDatum = {
  label: string;
  value: number;
  tooltipLabel?: string;
  isPlaceholder?: boolean;
  success?: number;
  failed?: number;
};

export function MiniBarChart({
  data,
  className,
}: {
  data: ChartDatum[];
  className?: string;
}) {
  const max = Math.max(1, ...data.map((item) => item.value));
  const signature = data
    .map((item) =>
      [
        item.label,
        item.tooltipLabel ?? "",
        item.value,
        item.isPlaceholder ? "placeholder" : "active",
      ].join(":"),
    )
    .join("|");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!signature) {
      return;
    }

    setIsReady(false);

    let innerFrame = 0;
    const outerFrame = window.requestAnimationFrame(() => {
      innerFrame = window.requestAnimationFrame(() => {
        setIsReady(true);
      });
    });

    return () => {
      window.cancelAnimationFrame(outerFrame);
      window.cancelAnimationFrame(innerFrame);
    };
  }, [signature]);

  return (
    <div
      className={cn(
        "flex h-44 items-end gap-3 border border-white/10 bg-[rgba(10,14,18,0.94)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]",
        className,
      )}
    >
      {data.map((item, index) => (
        <div
          key={`${item.label}-${index}`}
          className="group flex h-full min-w-0 flex-1 flex-col justify-end"
        >
          <div className="relative flex flex-1 items-end">
            <div className="absolute bottom-0 left-0 h-px w-full bg-white/10" />
            {item.isPlaceholder ? null : (
              <>
                <div
                  className={cn(
                    "relative w-full min-w-4 origin-bottom transition-all duration-[860ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
                    isReady
                      ? item.value === 0
                        ? "bg-sky-400/90 shadow-[0_0_18px_rgba(56,189,248,0.35)]"
                        : "bg-[linear-gradient(180deg,#7dd3fc,#0ea5e9)] opacity-95 shadow-[0_0_22px_rgba(14,165,233,0.34)] group-hover:shadow-[0_0_32px_rgba(14,165,233,0.55)]"
                      : "bg-white/15 opacity-40",
                  )}
                  style={{
                    height: isReady
                      ? item.value === 0
                        ? "3px"
                        : `${Math.max(14, (item.value / max) * 100)}%`
                      : "1px",
                    opacity: isReady ? (item.value === 0 ? 0.9 : 0.95) : 0.4,
                    transform: isReady ? "scaleY(1)" : "scaleY(0.25)",
                    transitionDelay: isReady ? `${index * 75}ms` : "0ms",
                  }}
                />
                <div className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap border border-white/10 bg-black px-2 py-1 text-xs text-white shadow-xl group-hover:block">
                  {item.tooltipLabel ?? item.label}, {item.value}
                </div>
              </>
            )}
          </div>
          <span className="mt-2 truncate text-center text-[10px] text-[var(--muted)]">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
