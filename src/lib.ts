import { useEffect, useRef, useState } from "react";

/* ---------- форматирование (ru-RU) ---------- */

const nf0 = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2, minimumFractionDigits: 2 });

export const fmtInt = (n: number) => nf0.format(Math.round(n));
export const fmtMoney = (n: number) => `${nf0.format(Math.round(n))} ₽`;

export function fmtCompact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${nf2.format(n / 1_000_000)} млн`;
  if (Math.abs(n) >= 1_000) return `${nf0.format(Math.round(n / 1_000))} тыс`;
  return nf0.format(n);
}

export const fmtPct = (n: number, d: 1 | 2 = 1) => `${(d === 1 ? nf1 : nf2).format(n)}%`;
export const fmtRoas = (n: number) => `${nf1.format(n)}×`;

export function fmtDelta(n: number): string {
  const sign = n > 0 ? "+" : n < 0 ? "−" : "±";
  return `${sign}${nf1.format(Math.abs(n))}%`;
}

/* ---------- prefers-reduced-motion ---------- */

export function prefersReduced(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ---------- count-up ---------- */

export function useCountUp(target: number, duration = 900): number {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);
  const rafRef = useRef(0);

  useEffect(() => {
    if (prefersReduced()) {
      fromRef.current = target;
      setValue(target);
      return;
    }
    const from = fromRef.current;
    if (from === target) return;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - p, 4); // easeOutQuart
      const v = from + (target - from) * e;
      setValue(v);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return value;
}

/* ---------- reveal on scroll ---------- */

export function useReveal<T extends HTMLElement>(threshold = 0.12) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReduced()) {
      el.classList.add("on");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            (en.target as HTMLElement).classList.add("on");
            io.unobserve(en.target);
          }
        });
      },
      { threshold, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}
