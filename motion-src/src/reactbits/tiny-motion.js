/*
 * The three pieces of `motion/react` that CountUp and ScrollVelocity use, in about 2 KB instead of ~140 KB.
 * Same call shapes as motion: animate(from, to, opts) -> { stop }, cubicBezier(x1, y1, x2, y2), useInView(ref, opts).
 */
import { useEffect, useState } from 'react';

/* CSS-style cubic-bézier easing: solve x(t) = progress for t, return y(t). */
export function cubicBezier(x1, y1, x2, y2) {
  const ax = 3 * x1 - 3 * x2 + 1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  const x = t => ((ax * t + bx) * t + cx) * t;
  const y = t => ((ay * t + by) * t + cy) * t;
  const dx = t => (3 * ax * t + 2 * bx) * t + cx;
  return p => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    let t = p;
    for (let i = 0; i < 8; i++) {
      const err = x(t) - p;
      if (Math.abs(err) < 1e-6) return y(t);
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0, hi = 1;
    t = p;
    for (let i = 0; i < 30; i++) {
      if (x(t) < p) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return y(t);
  };
}

/* Tween a number over `duration` seconds after `delay` seconds; linear unless `ease` is a function. */
export function animate(from, to, { duration = 0.3, delay = 0, ease, onUpdate, onComplete } = {}) {
  const easing = typeof ease === 'function' ? ease : t => t;
  let raf = 0;
  let start = 0;
  let stopped = false;
  const tick = now => {
    if (stopped) return;
    if (!start) start = now + delay * 1000;
    const elapsed = Math.max(0, now - start) / 1000;
    const p = duration > 0 ? Math.min(1, elapsed / duration) : 1;
    onUpdate?.(from + (to - from) * easing(p));
    if (p < 1) raf = requestAnimationFrame(tick);
    else onComplete?.();
  };
  raf = requestAnimationFrame(tick);
  return {
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
    }
  };
}

/* True once the element has entered the viewport (stays true with `once`). */
export function useInView(ref, { once = false, margin = '0px', amount = 0 } = {}) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin: margin, threshold: amount }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, margin, amount]);
  return inView;
}
