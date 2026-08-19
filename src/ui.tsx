import type { CSSProperties, ReactNode } from "react";
import { useId } from "react";
import { fmtDelta, useCountUp, useReveal } from "./lib";
import type { ChannelId } from "./data";

/* ================= иконки (свои, stroke 1.6) ================= */

type IcProps = { className?: string };
const base = "w-4 h-4";

export const Logo = ({ className = "w-7 h-7" }: IcProps) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
    <rect x="2" y="2" width="28" height="28" rx="8" stroke="currentColor" strokeWidth="2" opacity="0.35" />
    <path
      d="M6 17h4.5l2.5-7 4 12 3-8 1.6 3H26"
      stroke="#56d9a0"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const IcSearch = ({ className = base }: IcProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className} aria-hidden>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="M15.2 15.2 20 20M8 10.5h5M10.5 8v5" />
  </svg>
);

export const IcTarget = ({ className = base }: IcProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className} aria-hidden>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="12" cy="12" r="0.8" fill="currentColor" />
    <path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" />
  </svg>
);

export const IcChat = ({ className = base }: IcProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H12l-4.5 4v-4h-1A2.5 2.5 0 0 1 4 13.5v-7Z" />
    <path d="M8.5 9h7M8.5 12h4.5" />
  </svg>
);

export const IcMail = ({ className = base }: IcProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
    <path d="m4 7.5 8 6 8-6" />
  </svg>
);

export const IcCompass = ({ className = base }: IcProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m15.5 8.5-2.2 5-4.8 2 2.2-5 4.8-2Z" />
  </svg>
);

export const IcBolt = ({ className = base }: IcProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12l1-8Z" />
  </svg>
);

export const IcCoin = ({ className = base }: IcProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className} aria-hidden>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M9.5 16V8h4a2.5 2.5 0 0 1 0 5H9.5m0 0h5.5" />
  </svg>
);

export const IcMegaphone = ({ className = base }: IcProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M3 10.5v3a1.5 1.5 0 0 0 1.5 1.5H7l10 4.5v-15L7 9H4.5A1.5 1.5 0 0 0 3 10.5Z" />
    <path d="M20 10a3 3 0 0 1 0 4M8.5 15.5 10 20" />
  </svg>
);

export const IcTrash = ({ className = base }: IcProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5" />
    <path d="M10 11v5M14 11v5" />
  </svg>
);

export const IcPencil = ({ className = base }: IcProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="m14.5 5 4.5 4.5L8.5 20H4v-4.5L14.5 5Z" />
    <path d="m12.5 7 4.5 4.5" />
  </svg>
);

export const IcCheck = ({ className = base }: IcProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export function ChannelIcon({ id, className = base }: { id: ChannelId; className?: string }) {
  switch (id) {
    case "organic":
      return <IcSearch className={className} />;
    case "paid":
      return <IcTarget className={className} />;
    case "social":
      return <IcChat className={className} />;
    case "email":
      return <IcMail className={className} />;
    default:
      return <IcCompass className={className} />;
  }
}

/* ================= дельта ================= */

export function Delta({
  v,
  invert = false,
  className = "",
}: {
  v: number;
  invert?: boolean;
  className?: string;
}) {
  const good = invert ? v <= 0 : v >= 0;
  const flat = Math.abs(v) < 0.05;
  const color = flat ? "text-mute" : good ? "text-mint" : "text-coral";
  return (
    <span
      className={`inline-flex items-center gap-1 font-mono text-[11px] font-medium tabular-nums ${color} ${className}`}
      title="Изменение к прошлой неделе"
    >
      <svg
        viewBox="0 0 8 8"
        className={`w-2 h-2 transition-transform duration-300 ${v < 0 ? "rotate-180" : ""} ${flat ? "opacity-0" : ""}`}
        fill="currentColor"
        aria-hidden
      >
        <path d="M4 1 7.2 6.5H0.8L4 1Z" />
      </svg>
      {fmtDelta(v)}
    </span>
  );
}

/* ================= спарклайн ================= */

export function Sparkline({
  data,
  color,
  w = 120,
  h = 34,
  area = false,
  className = "",
}: {
  data: number[];
  color: string;
  w?: number;
  h?: number;
  area?: boolean;
  className?: string;
}) {
  const gid = useId().replace(/:/g, "");
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const px = 3;
  const pts = data.map((v, i) => {
    const x = px + (i / (data.length - 1)) * (w - px * 2);
    const y = h - px - ((v - min) / span) * (h - px * 2);
    return [x, y] as const;
  });
  const path = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} style={{ width: "100%", height: "auto" }} aria-hidden>
      {area && (
        <>
          <defs>
            <linearGradient id={`g${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={`${path} L${last[0]},${h} L${pts[0][0]},${h} Z`}
            fill={`url(#g${gid})`}
            className="spark-area"
          />
        </>
      )}
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="spark-path" />
      <circle cx={last[0]} cy={last[1]} r="2.6" fill={color} className="spark-area blink" />
    </svg>
  );
}

/* ================= панель ================= */

export function Panel({
  title,
  dot = "#56d9a0",
  aside,
  children,
  className = "",
  notch = false,
  hover = false,
}: {
  title: string;
  dot?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  notch?: boolean;
  hover?: boolean;
}) {
  return (
    <section
      className={`panel ${notch ? "panel-notch" : ""} ${hover ? "panel-hover" : ""} ${className}`}
      style={{ "--notch": dot } as CSSProperties}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: dot, boxShadow: `0 0 10px ${dot}66` }} />
          <h2 className="font-display text-[11px] font-bold tracking-[0.22em] uppercase text-mute">{title}</h2>
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

/* ================= анимированное число ================= */

export function CountUp({
  value,
  format,
  className = "",
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
}) {
  const v = useCountUp(value);
  return <span className={`tabular-nums ${className}`}>{format(v)}</span>;
}

/* ================= reveal-обёртка ================= */

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`rv ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
