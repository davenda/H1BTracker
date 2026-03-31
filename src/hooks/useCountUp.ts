/**
 * src/hooks/useCountUp.ts
 * Animates a number from 0 to `target` over `duration` ms
 * using a cubic ease-out easing curve.
 */

"use client";

import { useState, useEffect } from "react";

export function useCountUp(target: number, duration = 1200): number {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!target) return;
    let start: number | null = null;

    const step = (ts: number) => {
      if (!start) start = ts;
      const prog = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - prog, 3);
      setVal(Math.round(ease * target));
      if (prog < 1) requestAnimationFrame(step);
    };

    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [target, duration]);

  return val;
}

