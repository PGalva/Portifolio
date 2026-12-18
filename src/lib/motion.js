import { useEffect, useRef, useState } from 'react';

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useReducedMotion() {
  const [reduce, setReduce] = useState(prefersReducedMotion);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduce(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduce;
}

/** A setTimeout bag that is cleared on unmount (and on demand). */
export function useTimers() {
  const ref = useRef([]);
  const clear = () => { ref.current.forEach(clearTimeout); ref.current = []; };
  const later = (fn, ms) => { ref.current.push(setTimeout(fn, ms)); };
  useEffect(() => clear, []);
  return { later, clear };
}

/**
 * Types `text` out, `step` characters every `interval` ms, after `delay`.
 * Restarts whenever `key` changes. Instant when reduced motion is on.
 */
export function useTypewriter(text, { key, step = 3, interval = 18, delay = 250, enabled = true } = {}) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!enabled) { setN(0); return undefined; }
    if (reduce) { setN(text.length); return undefined; }
    setN(0);
    let i = 0;
    let t;
    const tick = () => {
      i = Math.min(text.length, i + step);
      setN(i);
      if (i < text.length) t = setTimeout(tick, interval);
    };
    t = setTimeout(tick, delay);
    return () => clearTimeout(t);
  }, [text, key, reduce, enabled]); // eslint-disable-line react-hooks/exhaustive-deps
  return { typed: text.slice(0, n), done: n >= text.length };
}
