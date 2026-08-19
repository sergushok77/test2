import type { ChannelTotal, Week } from "../data";
import { CHANNEL_META, pctDelta } from "../data";
import { fmtInt, fmtMoney } from "../lib";
import { ChannelIcon, CountUp, Delta, Panel } from "../ui";

export function Channels({ week, prevChannels }: { week: Week; prevChannels: ChannelTotal[] }) {
  const totals = {
    sessions: week.days.reduce((a, d) => a + d.s, 0),
    spend: week.days.reduce((a, d) => a + d.sp, 0),
  };
  const spendMix: Record<string, number> = { organic: 0.13, paid: 0.52, social: 0.25, email: 0.05, direct: 0.05 };
  const order = ["organic", "paid", "social", "email", "direct"] as const;

  const rows = order.map((id, idx) => {
    const sessions = week.split.reduce((a, d) => a + d.s[idx], 0);
    const leads = week.split.reduce((a, d) => a + d.l[idx], 0);
    const prev = prevChannels.find((p) => p.id === id)!;
    return {
      id,
      meta: CHANNEL_META[id],
      sessions,
      leads,
      share: (sessions / totals.sessions) * 100,
      cpl: (totals.spend * spendMix[id]) / Math.max(1, leads),
      delta: pctDelta(sessions, prev.sessions),
    };
  });

  const maxShare = Math.max(...rows.map((r) => r.share));
  const direct = rows[4];

  return (
    <Panel
      title="Источники трафика"
      dot="#5fb9f5"
      notch
      className="h-full"
      aside={<span className="font-mono text-[10.5px] text-dim">сессии · доля · CPL</span>}
    >
      <div className="px-3 pb-4 pt-1" key={week.id}>
        {rows.slice(0, 4).map((r, i) => (
          <div
            key={r.id}
            className="group grid grid-cols-[auto_1fr_auto] sm:grid-cols-[auto_1.2fr_1fr_auto_auto] items-center gap-x-3 gap-y-1 px-2 py-[9px] rounded-lg hover:bg-white/[0.035] transition-colors"
          >
            <span
              className="flex items-center justify-center w-8 h-8 rounded-lg border transition-transform duration-200 group-hover:scale-110"
              style={{ color: r.meta.color, background: `${r.meta.color}14`, borderColor: `${r.meta.color}33` }}
            >
              <ChannelIcon id={r.id} className="w-4 h-4" />
            </span>

            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="text-[13px] font-bold text-fog truncate">{r.meta.name}</span>
                <span className="font-mono text-[10px] text-dim">
                  <CountUp value={r.share} format={(n) => `${n.toFixed(1).replace(".", ",")}%`} />
                </span>
              </div>
              <div className="mt-1 h-[5px] rounded-full bg-white/5 overflow-hidden">
                <div
                  className="grow h-full rounded-full"
                  style={{
                    width: `${(r.share / maxShare) * 100}%`,
                    background: `linear-gradient(90deg, ${r.meta.color}55, ${r.meta.color})`,
                    animationDelay: `${i * 90 + 150}ms`,
                  }}
                />
              </div>
            </div>

            <div className="hidden sm:block font-mono text-[11.5px] text-fog tabular-nums text-right">
              <CountUp value={r.sessions} format={(n) => fmtInt(n)} />
              <span className="text-dim text-[10px] block">
                лиды: {fmtInt(r.leads)}
              </span>
            </div>

            <div className="hidden sm:block text-right">
              <Delta v={r.delta} />
            </div>

            <div className="font-mono text-[10.5px] text-mute text-right whitespace-nowrap">
              CPL <span className="text-fog">{Math.round(r.cpl)} ₽</span>
            </div>
          </div>
        ))}

        <div className="mt-2 mx-2 px-3 py-2.5 rounded-lg border border-dashed border-white/10 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-[11.5px] text-mute">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: direct.meta.color }} />
            {direct.meta.name} — не размечены UTM
          </span>
          <span className="font-mono text-[11px] text-fog tabular-nums">
            {fmtInt(direct.sessions)} · {direct.share.toFixed(1).replace(".", ",")}%
          </span>
        </div>

        <p className="mt-3 px-2 font-mono text-[10.5px] text-dim">
          Расход недели: <span className="text-amber">{fmtMoney(totals.spend)}</span> · 52% бюджета уходит в платный трафик
        </p>
      </div>
    </Panel>
  );
}
