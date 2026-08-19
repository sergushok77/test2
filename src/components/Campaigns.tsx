import { useMemo, useState } from "react";
import type { Campaign, Week } from "../data";
import { CHANNEL_META } from "../data";
import { fmtInt, fmtMoney } from "../lib";
import { ChannelIcon, IcTrash, Panel, Sparkline } from "../ui";

type SortKey = "leads" | "cpl" | "roas";

const cpl = (c: Campaign) => c.spend / Math.max(1, c.leads);

function SortBtn({ label, k, sort, setSort }: { label: string; k: SortKey; sort: { k: SortKey; dir: 1 | -1 }; setSort: (s: { k: SortKey; dir: 1 | -1 }) => void }) {
  const active = sort.k === k;
  return (
    <button
      onClick={() => setSort({ k, dir: active ? ((sort.dir * -1) as 1 | -1) : -1 })}
      className={`inline-flex items-center gap-1 font-display text-[10px] font-bold tracking-[0.18em] uppercase transition-colors cursor-pointer ${
        active ? "text-mint" : "text-mute hover:text-fog"
      }`}
    >
      {label}
      <svg viewBox="0 0 8 8" className={`w-2 h-2 transition-transform duration-200 ${active ? "" : "opacity-30"} ${active && sort.dir === 1 ? "rotate-180" : ""}`} fill="currentColor" aria-hidden>
        <path d="M4 6.5 0.8 1h6.4L4 6.5Z" />
      </svg>
    </button>
  );
}

function roasColor(r: number) {
  if (r >= 4) return "text-mint";
  if (r >= 2) return "text-amber";
  return "text-coral";
}

export function Campaigns({
  week,
  onDelete,
}: {
  week: Week;
  onDelete?: (id: string) => void;
}) {
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: "roas", dir: -1 });

  const rows = useMemo(() => {
    const val = (c: Campaign) => (sort.k === "leads" ? c.leads : sort.k === "cpl" ? cpl(c) : c.roas);
    return [...week.campaigns].sort((a, b) => (val(a) - val(b)) * sort.dir);
  }, [week, sort]);

  return (
    <Panel
      title="Топ кампаний"
      dot="#b79cf0"
      notch
      className="h-full"
      aside={<span className="font-mono text-[10.5px] text-dim">кликните заголовок — сортировка</span>}
    >
      <div className="overflow-x-auto pb-1">
        <table className="w-full min-w-[660px] text-[12.5px]">
          <thead>
            <tr className="border-b border-white/6">
              <th className="text-left px-5 py-2.5 font-display text-[10px] font-bold tracking-[0.18em] uppercase text-mute">Кампания</th>
              <th className="text-left px-2 py-2.5 font-display text-[10px] font-bold tracking-[0.18em] uppercase text-mute">Расход / бюджет</th>
              <th className="text-right px-2 py-2.5"><SortBtn label="Лиды" k="leads" sort={sort} setSort={setSort} /></th>
              <th className="text-right px-2 py-2.5"><SortBtn label="CPL" k="cpl" sort={sort} setSort={setSort} /></th>
              <th className="text-right px-2 py-2.5"><SortBtn label="ROAS" k="roas" sort={sort} setSort={setSort} /></th>
              <th className="text-right px-5 py-2.5 font-display text-[10px] font-bold tracking-[0.18em] uppercase text-mute">7 дней</th>
            </tr>
          </thead>
          <tbody key={week.id}>
            {rows.map((c) => {
              const meta = CHANNEL_META[c.ch];
              const pct = Math.min(100, (c.spend / c.budget) * 100);
              const over = pct > 95;
              return (
                <tr key={c.id} className="group border-b border-white/4 last:border-0 hover:bg-white/[0.035] transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex items-center justify-center w-7 h-7 rounded-md border shrink-0 transition-transform duration-200 group-hover:scale-110"
                        style={{ color: meta.color, background: `${meta.color}12`, borderColor: `${meta.color}30` }}
                      >
                        <ChannelIcon id={c.ch} className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-fog truncate flex items-center gap-2">
                          <span className="truncate">{c.name}</span>
                          {c.status === "paused" && (
                            <span className="font-mono text-[9px] tracking-wider text-coral border border-coral/40 rounded px-1.5 py-px uppercase shrink-0">пауза</span>
                          )}
                          {c.manual && <span className="chip-hand shrink-0">ввод</span>}
                        </div>
                        <div className="text-[10.5px] text-dim">{meta.short}</div>
                      </div>
                      {c.manual && onDelete && (
                        <button
                          onClick={() => onDelete(c.id)}
                          title={`Удалить строку «${c.name}»`}
                          type="button"
                          className="ml-auto shrink-0 p-1.5 rounded-md text-dim opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-coral hover:bg-coral/10 transition-all duration-200 cursor-pointer"
                        >
                          <IcTrash className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-2 py-3 min-w-[150px]">
                    <div className="font-mono text-[11px] text-fog tabular-nums">
                      {fmtMoney(c.spend)} <span className="text-dim">/ {fmtMoney(c.budget)}</span>
                    </div>
                    <div className="mt-1.5 h-1 rounded-full bg-white/6 overflow-hidden w-[132px]">
                      <div
                        className="grow h-full rounded-full"
                        style={{ width: `${pct}%`, background: over ? "#f0705a" : meta.color }}
                      />
                    </div>
                  </td>
                  <td className="px-2 py-3 text-right font-mono text-[12px] text-fog tabular-nums">{fmtInt(c.leads)}</td>
                  <td className="px-2 py-3 text-right font-mono text-[12px] text-mute tabular-nums">{Math.round(cpl(c))} ₽</td>
                  <td className={`px-2 py-3 text-right font-mono text-[12px] font-bold tabular-nums ${roasColor(c.roas)}`}>
                    {c.roas.toFixed(1).replace(".", ",")}×
                  </td>
                  <td className="px-5 py-3">
                    <div className="w-[86px] ml-auto">
                      <Sparkline data={c.trend} color={roasColor(c.roas) === "text-mint" ? "#56d9a0" : roasColor(c.roas) === "text-amber" ? "#f2b23e" : "#f0705a"} w={86} h={26} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
