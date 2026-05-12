"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

type TriggerMode = "load" | "view";
type Direction = "left" | "right" | "up" | "down";

type SnapRevealGroupProps = {
  children: React.ReactNode;
  className?: string;
  rootMargin?: string;
  threshold?: number;
  trigger?: TriggerMode;
};

type SnapRevealItemProps = {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction: Direction;
};

const SnapRevealContext = createContext(false);

const hiddenStateByDirection: Record<Direction, string> = {
  down: "translate-y-14",
  left: "-translate-x-20",
  right: "translate-x-20",
  up: "-translate-y-14",
};

export function SnapRevealGroup({
  children,
  className = "",
  rootMargin = "0px 0px -8% 0px",
  threshold = 0.58,
  trigger = "view",
}: SnapRevealGroupProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (trigger === "load") {
      const timeoutId = window.setTimeout(() => {
        setVisible(true);
      }, 90);

      return () => window.clearTimeout(timeoutId);
    }

    const node = ref.current;

    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }

        setVisible(true);
        observer.disconnect();
      },
      {
        rootMargin,
        threshold,
      },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [rootMargin, threshold, trigger]);

  return (
    <div ref={ref} className={className}>
      <SnapRevealContext.Provider value={visible}>
        {children}
      </SnapRevealContext.Provider>
    </div>
  );
}

export function SnapRevealItem({
  children,
  className = "",
  delayMs = 0,
  direction,
}: SnapRevealItemProps) {
  const visible = useContext(SnapRevealContext);

  return (
    <div
      className={`transform-gpu transition-[opacity,transform,filter] duration-[980ms] ease-[cubic-bezier(0.22,1,0.36,1.02)] will-change-transform motion-reduce:translate-x-0 motion-reduce:translate-y-0 motion-reduce:opacity-100 ${
        visible
          ? "translate-x-0 translate-y-0 scale-100 opacity-100 blur-0"
          : `${hiddenStateByDirection[direction]} scale-[0.985] opacity-0 blur-[1.5px]`
      } ${className}`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}
