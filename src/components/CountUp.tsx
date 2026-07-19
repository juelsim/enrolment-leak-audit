import { useEffect, useRef, useState } from "react";

function prefersReduced(): boolean {
  return (
    typeof window !== "undefined" &&
    !!window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Eases a number from 0 up to `target`. Honors prefers-reduced-motion by
 * jumping straight to the value (no animation).
 */
export function useCountUp(target: number, durationMs = 1500): number {
  const [value, setValue] = useState(() => (prefersReduced() ? target : 0));
  const fromRef = useRef(prefersReduced() ? target : 0);
  const rafRef = useRef(0);

  useEffect(() => {
    if (prefersReduced()) {
      setValue(target);
      fromRef.current = target;
      return;
    }
    // Animate from wherever the number currently is to the new target, so a
    // retarget (e.g. the assumption slider) glides instead of snapping to 0.
    const from = fromRef.current;
    const startTime = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      const v = from + (target - from) * eased;
      fromRef.current = v;
      setValue(v);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else fromRef.current = target;
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, durationMs]);

  return value;
}

/** Renders a live-counting number through a formatter. */
export function CountUp({
  target,
  durationMs,
  format,
  className,
}: {
  target: number;
  durationMs?: number;
  format: (n: number) => string;
  className?: string;
}) {
  const value = useCountUp(target, durationMs);
  return <span className={className}>{format(value)}</span>;
}
