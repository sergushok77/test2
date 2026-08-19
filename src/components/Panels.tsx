import type { Week } from "../data";
import { getFunnel } from "../data";
import { fmtCompact, fmtInt, fmtPct } from "../lib";
import { CountUp, Panel } from "../ui";

const STAGE_COLORS = ["#e9f2ec", "#56d9a0", "#56d9a0", "#f2b23e", "#f0705a"];
const STAGE_OPACITY = [0.9, 0.8, 0.62, 0.85, 0.9];

export function Funnel({ week }: { week: Week }) {
  const stages = getFunnel(week);
  const first = stages[0].value;

  return (
    <Panel title="Воронка недели" dot="#f2b23e" notch className="flex-1">
      <div className="px-5 pb-5 pt-2 space-y-2.5" key={week.id}>
        {stages.map((st, i) => {
          const w = Math.max(9, Math.pow(st.value / first, 0.28) * 100);
          return (
            <div key={st.label} className="group">
              <div className="flex items-baseline justify-between gap-3 mb-1">
                <span className="text-[11.5px] font-semibold text-mute group-hover:text-fog transition-colors">
                  {st.label}
                </span>
                <span className="font-mono text-[11.5px] text-fog tabular-nums">
                  <CountUp value={st.value} format={(n) => fmtCompact(n)} />
                  {st.rate !== null && (
                    <span className="text-dim ml-2">↓ {fmtPct(st.rate, 1)}</span>
                  )}
                </span>
              </div>
              <div className="h-[18px] rounded-md bg-white/4 overflow-hidden">
                <div
                  className="grow h-full rounded-md transition-[filter] group-hover:brightness-125"
                  style={{
                    width: `${w}%`,
                    background: `linear-gradient(90deg, ${STAGE_COLORS[i]}22, ${STAGE_COLORS[i]})`,
                    opacity: STAGE_OPACITY[i],
                    animationDelay: `${i * 90 + 200}ms`,
                    boxShadow: `0 0 14px ${STAGE_COLORS[i]}33`,
                  }}
                />
              </div>
            </div>
          );
        })}
        <p className="pt-1.5 font-mono text-[10.5px] text-dim">
          Проходимость «показы → сделки»: <span className="text-amber">{fmtPct((stages[4].value / first) * 100, 2)}</span>
        </p>
      </div>
    </Panel>
  );
}

export function EmailCard({ week }: { week: Week }) {
  const e = week.email;
  const rows = [
    { label: "Open Rate", value: e.open, color: "#56d9a0" },
    { label: "CTR", value: e.ctr, color: "#5fb9f5" },
    { label: "Отписки", value: e.unsub, color: "#f0705a" },
  ];
  return (
    <Panel title="Email · «Чёрная пятница»" dot="#f0705a" hover>
      <div className="px-5 pb-5 pt-1" key={week.id}>
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="font-display font-black text-[30px] leading-none text-fog">
              <CountUp value={e.open} format={(n) => fmtPct(n, 1)} />
            </div>
            <div className="text-[10.5px] uppercase tracking-[0.14em] text-dim mt-1.5">open rate кампании</div>
          </div>
          <div className="text-right font-mono text-[10.5px] text-dim leading-relaxed">
            <div>
              отправлено <span className="text-fog">{fmtInt(e.sent)}</span>
            </div>
            <div>
              доставлено <span className="text-fog">{fmtInt(e.delivered)}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {rows.map((r) => (
            <div key={r.label}>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-mute font-semibold">{r.label}</span>
                <span className="font-mono text-fog tabular-nums">
                  <CountUp value={r.value} format={(n) => fmtPct(n, r.value < 1 ? 2 : 1)} />
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/6 overflow-hidden">
                <div
                  className="grow h-full rounded-full"
                  style={{
                    width: `${Math.min(100, r.value * (r.label === "CTR" ? 8 : r.label === "Отписки" ? 120 : 2))}%`,
                    background: r.color,
                    boxShadow: `0 0 10px ${r.color}55`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}
