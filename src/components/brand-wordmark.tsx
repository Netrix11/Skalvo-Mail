"use client";

import { useEffect, useRef, useState } from "react";

type BrandWordmarkProps = {
  size?: "sm" | "md" | "lg";
  animate?: boolean;
  className?: string;
};

const sizeClasses = {
  sm: "text-2xl",
  md: "text-[1.9rem]",
  lg: "text-[2.6rem] sm:text-[3.2rem]",
};

const SCRAMBLE_SOURCE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
const TARGET = "Mail";

function randomChars(length: number) {
  return Array.from({ length }, () => {
    return SCRAMBLE_SOURCE[Math.floor(Math.random() * SCRAMBLE_SOURCE.length)];
  }).join("");
}

export function BrandWordmark({
  size = "md",
  animate = false,
  className = "",
}: BrandWordmarkProps) {
  const [display, setDisplay] = useState(".");
  const timerRefs = useRef<number[]>([]);

  useEffect(() => {
    if (!animate) {
      setDisplay(".");
      return;
    }

    const clearTimers = () => {
      timerRefs.current.forEach((timer) => {
        window.clearTimeout(timer);
        window.clearInterval(timer);
      });
      timerRefs.current = [];
    };

    const runReverse = () => {
      const frames = 6;
      let frame = 0;

      const reverseInterval = window.setInterval(() => {
        frame += 1;

        if (frame <= 2) {
          const kept = Math.max(0, TARGET.length - frame);
          const next =
            kept > 0
              ? `${TARGET.slice(0, kept)}${randomChars(TARGET.length - kept)}`
              : `.${randomChars(2)}`;

          setDisplay(next);
          return;
        }

        const tail = Math.max(0, frames - frame);
        setDisplay(tail > 0 ? `.${randomChars(tail)}` : ".");

        if (frame >= frames) {
          window.clearInterval(reverseInterval);
          setDisplay(".");
        }
      }, 85);

      timerRefs.current.push(reverseInterval);
    };

    const runForward = () => {
      const totalFrames = Math.round(1000 / 70);
      let frame = 0;

      const forwardInterval = window.setInterval(() => {
        frame += 1;
        const progress = Math.min(1, frame / totalFrames);
        const resolvedCount = Math.floor(progress * TARGET.length);

        setDisplay(
          TARGET.split("")
            .map((char, index) => {
              if (index < resolvedCount) {
                return char;
              }

              return SCRAMBLE_SOURCE[
                Math.floor(Math.random() * SCRAMBLE_SOURCE.length)
              ];
            })
            .join(""),
        );

        if (frame >= totalFrames) {
          window.clearInterval(forwardInterval);
          setDisplay(TARGET);

          const reverseTimeout = window.setTimeout(runReverse, 1500);
          timerRefs.current.push(reverseTimeout);
        }
      }, 70);

      timerRefs.current.push(forwardInterval);
    };

    const startDelay = window.setTimeout(() => {
      runForward();

      const cycleInterval = window.setInterval(() => {
        runForward();
      }, 6200);

      timerRefs.current.push(cycleInterval);
    }, 1600);

    timerRefs.current.push(startDelay);

    return clearTimers;
  }, [animate]);

  return (
    <span
      className={`font-display inline-flex items-baseline font-bold tracking-tight text-white ${sizeClasses[size]} ${className}`}
    >
      <span>Skalvo</span>
      {animate ? (
        <span className="relative ml-[0.08em] inline-flex text-[#0ea5e9]">
          <span aria-hidden="true" className="invisible select-none">
            Mail
          </span>
          <span className="absolute inset-0 whitespace-nowrap">{display}</span>
        </span>
      ) : (
        <span className="ml-[0.08em] text-[#0ea5e9]">.</span>
      )}
    </span>
  );
}
