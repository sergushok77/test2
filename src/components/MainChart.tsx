import { useMemo, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Week } from "../data";
import { CHANNEL_META } from "../data";
import { fmtCompact, fmtInt, fmtPct } from "../lib";
import { Panel } from "../ui";

type Filter = "all" | "organic" | "paid" | "social" | "email";

const FILTERS: Array<{ id: Filter; label: string; color: string }> = [
  { id: "all", label: "Все каналы", color: "#56d9a0" },
  { id: "organic", label: "Органика", color: "#56d9a0" },
  { id: "paid", label: "Платный", color: "#f2b23e" },
  { id: "social", label: "Соцсети", color: "#5fb9f5" },
  { id: "email", label: "Email", color: "#f0705a" },
];

const IDX: Record<Exclude<Filter, "all">, number> = { organic: 0, paid: 1, social: 2, email: 3 };

function ChartTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="panel px-3.5 py-3 !rounded-lg shadow-xl shadow-black/50 min-w-[168px]">
      <div className="font-display text-[11px] font-bold tracking-wider text-fog">
        {label} <span className="text-dim font-mono font-normal">{row.date}</span>
      </div>
      <div className="mt-2 space-y-1.5 font-mono text-[11.5px]">
        <div className="flex justify-between gap-6">
          <span className="text-mute">Сессии</span>
          <span className="text-fog">{fmtInt(row.sessions)}</span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-mute">Лиды</span>
          <span className="text-mint">{fmtInt(row.leads)}</span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-mute">Конверсия</span>
          <span className="text-amber">{fmtPct(row.conv, 2)}</span>
        </div>
      </div>
    </div>
  );
}

export function MainChart({ week }: { week: Week }) {
  const [filter, setFilter] = useState<Filter>("all");
  const color = FILTERS.find((f) => f.id === filter)!.color;

  const data = useMemo(
    () =>
      week.days.map((day, i) => {
        const s = filter === "all" ? day.s : week.split[i].s[IDX[filter]];
        const l = filter === "all" ? day.l : week.split[i].l[IDX[filter]];
        return { name: day.d, date: day.date, sessions: s, leads: l, conv: +((l / s) * 100).toFixed(2) };
      }),
    [week, filter],
  );

  const peak = data.reduce((a, b) => (b.sessions > a.sessions ? b : a), data[0]);
  const bestConv = data.reduce((a, b) => (b.conv > a.conv ? b : a), data[0]);

  return (
    <Panel
      title="Динамика недели"
      dot={color}
      notch
      className="h-full flex flex-col"
      aside={
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`group flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11.5px] font-semibold transition-all duration-200 cursor-pointer ${
                filter === f.id
                  ? "bg-raise border-white/15 text-fog"
                  : "border-transparent text-mute hover:text-fog hover:bg-white/4"
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full transition-transform group-hover:scale-125"
                style={{ background: f.color, boxShadow: filter === f.id ? `0 0 8px ${f.color}` : "none" }}
              />
              {f.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="px-2 sm:px-3 pt-1 flex-1" key={`${week.id}-${filter}`}>
        <ResponsiveContainer width="100%" height={292}>
          <ComposedChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke="rgba(233,242,236,0.06)" />
            <XAxis
              dataKey="name"
              axisLine={{ stroke: "rgba(233,242,236,0.1)" }}
              tickLine={false}
              tick={{ fill: "#5d7268", fontSize: 11, fontFamily: "JetBrains Mono" }}
              dy={6}
            />
            <YAxis
              yAxisId="s"
              orientation="left"
              axisLine={false}
              tickLine={false}
              width={44}
              tickFormatter={(v: number) => fmtCompact(v)}
              tick={{ fill: "#5d7268", fontSize: 10.5, fontFamily: "JetBrains Mono" }}
            />
            <YAxis
              yAxisId="c"
              orientation="right"
              axisLine={false}
              tickLine={false}
              width={40}
              unit="%"
              domain={[0, (max: number) => Math.ceil(max * 1.4 * 10) / 10]}
              tick={{ fill: "#f2b23e", fontSize: 10.5, fontFamily: "JetBrains Mono", opacity: 0.75 }}
            />
            <Tooltip content={<ChartTip />} cursor={{ fill: "rgba(233,242,236,0.045)" }} />
            <Bar
              yAxisId="s"
              dataKey="sessions"
              fill={color}
              fillOpacity={0.85}
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
              animationDuration={700}
            />
            <Line
              yAxisId="c"
              type="monotone"
              dataKey="conv"
              stroke="#f2b23e"
              strokeWidth={2.2}
              dot={{ r: 3, fill: "#f2b23e", strokeWidth: 0 }}
              activeDot={{ r: 4.5 }}
              animationDuration={800}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <footer className="px-5 py-3 border-t border-white/6 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10.5px] text-dim">
        <span>
          пик сессий — <span className="text-fog">{peak.name} · {fmtInt(peak.sessions)}</span>
        </span>
        <span>
          лучшая конверсия — <span className="text-amber">{bestConv.name} · {fmtPct(bestConv.conv, 2)}</span>
        </span>
        <span className="ml-auto flex items-center gap-3">
          <span className="flex items-center gap-1.5"><i className="w-2 h-2 rounded-[3px] inline-block" style={{ background: color }} /> сессии</span>
          <span className="flex items-center gap-1.5"><i className="w-3 h-0.5 rounded inline-block bg-amber" /> конверсия, %</span>
        </span>
      </footer>
    </Panel>
  );
}
