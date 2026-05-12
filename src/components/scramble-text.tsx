"use client";

import { useEffect, useRef, useState } from "react";

type ScrambleTextProps = {
  text: string;
  className?: string;
  speed?: number;
  resolveDuration?: number;
};

const CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";

function maskText(text: string) {
  return text.replace(/[A-Za-z]/g, "0");
}

export function ScrambleText({
  text,
  className = "",
  speed = 40,
  resolveDuration = 900,
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(() => maskText(text));
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLSpanElement | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    setDisplay(maskText(text));
    setHasAnimated(false);
  }, [text]);

  useEffect(() => {
    const node = ref.current;

    if (!node || hasAnimated) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }

        let frame = 0;
        const totalFrames = Math.max(1, Math.round(resolveDuration / speed));

        intervalRef.current = window.setInterval(() => {
          frame += 1;
          const progress = Math.min(1, frame / totalFrames);
          const resolvedCount = Math.floor(progress * text.length);

          setDisplay(
            text
              .split("")
              .map((char, index) => {
                if (char === " ") {
                  return " ";
                }

                if (index < resolvedCount) {
                  return char;
                }

                return CHARACTERS[
                  Math.floor(Math.random() * CHARACTERS.length)
                ];
              })
              .join(""),
          );

          if (frame >= totalFrames) {
            if (intervalRef.current) {
              window.clearInterval(intervalRef.current);
              intervalRef.current = null;
            }

            setDisplay(text);
            setHasAnimated(true);
          }
        }, speed);

        observer.disconnect();
      },
      {
        threshold: 0.15,
        rootMargin: "-100px 0px",
      },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, [hasAnimated, resolveDuration, speed, text]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
