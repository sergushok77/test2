import { useEffect, useMemo, useState } from "react";
import type { ChannelId, ManualCampaign, ManualPatch, MetricKey, Totals } from "./data";
import {
  CHANNEL_META,
  CHANNEL_ORDER,
  EMPTY_PATCH,
  MONTH_PLAN,
  WEEKS,
  WEEK_44_SPLIT,
  WEEK_44_TOTALS,
  applyPatch,
  getChannels,
  getTotals,
  patchSize,
} from "./data";
import { fmtCompact, fmtPct } from "./lib";
import { CountUp, IcBolt, IcCoin, IcMegaphone, IcPencil, Reveal } from "./ui";
import { TopBar } from "./components/TopBar";
import { KpiSection } from "./components/Kpi";
import { MainChart } from "./components/MainChart";
import { EmailCard, Funnel } from "./components/Panels";
import { Channels } from "./components/Channels";
import { Campaigns } from "./components/Campaigns";
import { ManualEntry } from "./components/ManualEntry";

const SPEND_MIX: Record<ChannelId, number> = { organic: 0.13, paid: 0.52, social: 0.25, email: 0.05, direct: 0.05 };

const TOTALS_44: Totals = (() => {
  const t = WEEK_44_TOTALS;
  const deals = Math.round(t.leads * 0.2468);
  return {
    ...t,
    cpl: t.spend / t.leads,
    roas: t.revenue / t.spend,
    conv: (t.leads / t.sessions) * 100,
    deals,
    aov: t.revenue / deals,
  };
})();

const CHANNELS_44 = CHANNEL_ORDER.map((id, idx) => {
  const sessions = WEEK_44_SPLIT.reduce((a, d) => a + d.s[idx], 0);
  const leads = WEEK_44_SPLIT.reduce((a, d) => a + d.l[idx], 0);
  return {
    id,
    sessions,
    leads,
    share: (sessions / WEEK_44_TOTALS.sessions) * 100,
    cpl: (WEEK_44_TOTALS.spend * SPEND_MIX[id]) / Math.max(1, leads),
  };
});

const LS_KEY = "pulse-week-manual-v1";

function loadManual(): Record<string, ManualPatch> {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ManualPatch>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [weekIdx, setWeekIdx] = useState(WEEKS.length - 1);
  const [manual, setManual] = useState<Record<string, ManualPatch>>(loadManual);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(manual));
    } catch {
      /* приватный режим — пропускаем */
    }
  }, [manual]);

  const week = WEEKS[weekIdx];
  const patch = manual[week.id] ?? EMPTY_PATCH;
  const patchCount = patchSize(patch);

  /* неделя с применёнными ручными корректировками — её видят все секции */
  const viewWeek = useMemo(() => applyPatch(week, patch), [week, patch]);

  const totals = useMemo(() => getTotals(viewWeek), [viewWeek]);
  const prevTotals = useMemo(() => {
    if (weekIdx === 0) return TOTALS_44;
    const pw = WEEKS[weekIdx - 1];
    return getTotals(applyPatch(pw, manual[pw.id] ?? EMPTY_PATCH));
  }, [weekIdx, manual]);
  const prevChannels = useMemo(() => {
    if (weekIdx === 0) return CHANNELS_44;
    const pw = WEEKS[weekIdx - 1];
    return getChannels(applyPatch(pw, manual[pw.id] ?? EMPTY_PATCH));
  }, [weekIdx, manual]);

  const planSum = WEEKS.slice(0, weekIdx + 1).reduce(
    (a, w) => a + getTotals(applyPatch(w, manual[w.id] ?? EMPTY_PATCH)).revenue,
    0,
  );
  const planPct = (planSum / MONTH_PLAN) * 100;

  /* ---- обработчики ручного ввода ---- */
  const mutatePatch = (fn: (p: ManualPatch) => ManualPatch) =>
    setManual((m) => ({ ...m, [week.id]: fn(m[week.id] ?? EMPTY_PATCH) }));

  const addManualCampaign = (c: ManualCampaign) =>
    mutatePatch((p) => ({ ...p, campaigns: [...p.campaigns, c] }));

  const removeManualCampaign = (id: string) =>
    mutatePatch((p) => ({ ...p, campaigns: p.campaigns.filter((c) => c.id !== id) }));

  const setManualMetric = (k: MetricKey, v: number | null) =>
    mutatePatch((p) => {
      const metrics = { ...p.metrics };
      if (v == null) delete metrics[k];
      else metrics[k] = v;
      return { ...p, metrics };
    });

  const resetManual = () =>
    setManual((m) => {
      const next = { ...m };
      delete next[week.id];
      return next;
    });

  const insights = useMemo(() => {
    const bestDay = viewWeek.days.reduce((a, b) => (b.rv > a.rv ? b : a), viewWeek.days[0]);
    const dayShare = (bestDay.rv / totals.revenue) * 100;
    const leadByCh = CHANNEL_ORDER.map((id, idx) => ({
      id,
      leads: viewWeek.split.reduce((a, d) => a + d.l[idx], 0),
    }));
    const topCh = leadByCh.reduce((a, b) => (b.leads > a.leads ? b : a), leadByCh[0]);
    const topCamp = viewWeek.campaigns.reduce((a, b) => (b.roas > a.roas ? b : a), viewWeek.campaigns[0]);
    return { bestDay, dayShare, topCh, topCamp };
  }, [viewWeek, totals]);

  return (
    <div className="relative min-h-screen">
      <div className="bg-grid" aria-hidden />
      <div className="bg-light" aria-hidden />
      <div className="noise" aria-hidden />

      <TopBar />

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6">
        {/* ======= заголовок отчёта ======= */}
        <header className="relative pt-9 pb-7 overflow-hidden">
          <div
            className="absolute -right-4 -top-16 font-display font-black text-[170px] sm:text-[230px] leading-none text-transparent select-none pointer-events-none"
            style={{ WebkitTextStroke: "1.5px rgba(233,242,236,0.07)" }}
            aria-hidden
          >
            {week.num}
          </div>

          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="font-mono text-[11px] tracking-[0.32em] uppercase text-mint mb-3">
                Операционная сводка · маркетинг
              </div>
              <h1 className="font-display font-black text-[42px] sm:text-[58px] leading-[0.95] tracking-tight text-fog">
                НЕДЕЛЯ <span className="text-mint">{week.num}</span>
              </h1>
              <p className="mt-3 text-[15px] text-mute">
                {week.range} 2025 · 7 дней · все каналы привлечения
              </p>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-4">
              <div className="flex items-center gap-1.5 p-1 rounded-xl border border-white/10 bg-panel">
                {WEEKS.map((w, i) => (
                  <button
                    key={w.id}
                    onClick={() => setWeekIdx(i)}
                    className={`px-3.5 py-2 rounded-lg text-left transition-all duration-200 cursor-pointer ${
                      i === weekIdx
                        ? "bg-mint text-bg shadow-[0_0_24px_rgba(86,217,160,0.35)]"
                        : "text-mute hover:text-fog hover:bg-white/5"
                    }`}
                  >
                    <span className="block font-display text-[11px] font-bold tracking-wider">НЕД {w.num}</span>
                    <span className={`block text-[9.5px] font-mono ${i === weekIdx ? "text-bg/70" : "text-dim"}`}>
                      {w.range}
                    </span>
                  </button>
                ))}
              </div>

              <div className="w-full sm:w-64">
                <div className="flex justify-between font-mono text-[10.5px] text-dim mb-1.5">
                  <span className="uppercase tracking-[0.14em]">План ноября</span>
                  <span className="text-mint">
                    <CountUp value={planPct} format={(n) => fmtPct(n, 1)} />
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/6 overflow-hidden">
                  <div
                    className="grow h-full rounded-full bg-gradient-to-r from-amber/70 to-mint"
                    style={{ width: `${Math.min(100, planPct)}%` }}
                  />
                </div>
                <div className="mt-1.5 font-mono text-[10.5px] text-dim">
                  <CountUp value={planSum} format={(n) => fmtCompact(n)} /> ₽ из {fmtCompact(MONTH_PLAN)} ₽
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ======= контент недели (перезапускает анимации при смене) ======= */}
        <main key={week.id} className="swap space-y-4 sm:space-y-5 pb-10">
          <Reveal>
            <KpiSection week={viewWeek} totals={totals} prev={prevTotals} planPct={planPct} planSum={planSum} />
          </Reveal>

          {/* инсайты */}
          <Reveal delay={80}>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-dim mr-1">Инсайты недели</span>
              {patchCount > 0 && (
                <span className="inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full border border-coral/40 bg-coral/10 text-[12px] text-fog transition-all duration-200 hover:-translate-y-0.5">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full text-coral bg-coral/15">
                    <IcPencil className="w-3.5 h-3.5" />
                  </span>
                  Ручной ввод: {patchCount} {patchCount === 1 ? "правка" : patchCount < 5 ? "правки" : "правок"} — сводка пересчитана
                </span>
              )}
              {[
                {
                  icon: <IcCoin className="w-3.5 h-3.5" />,
                  color: "#56d9a0",
                  text: `${insights.bestDay.d === "Пт" ? "Пятница" : insights.bestDay.d} — ${insights.dayShare.toFixed(1).replace(".", ",")}% выручки недели (${insights.bestDay.date})`,
                },
                {
                  icon: <IcMegaphone className="w-3.5 h-3.5" />,
                  color: "#f2b23e",
                  text: `«${insights.topCamp.name}» — лучший ROAS: ${insights.topCamp.roas.toFixed(1).replace(".", ",")}×`,
                },
                {
                  icon: <IcBolt className="w-3.5 h-3.5" />,
                  color: "#5fb9f5",
                  text: `${CHANNEL_META[insights.topCh.id].name} — ${Math.round((insights.topCh.leads / totals.leads) * 100)}% всех лидов`,
                },
              ].map((p) => (
                <span
                  key={p.text}
                  className="group inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full border border-white/10 bg-panel text-[12px] text-mute hover:text-fog hover:border-white/25 transition-all duration-200 hover:-translate-y-0.5"
                >
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-full"
                    style={{ color: p.color, background: `${p.color}16` }}
                  >
                    {p.icon}
                  </span>
                  {p.text}
                </span>
              ))}
            </div>
          </Reveal>

          {/* график + воронка + email */}
          <div className="grid grid-cols-12 gap-4 sm:gap-5">
            <Reveal className="col-span-12 lg:col-span-8" delay={60}>
              <MainChart week={viewWeek} />
            </Reveal>
            <div className="col-span-12 lg:col-span-4 flex flex-col gap-4 sm:gap-5">
              <Reveal delay={140} className="flex-1 flex flex-col [&>div]:flex-1">
                <Funnel week={viewWeek} />
              </Reveal>
              <Reveal delay={200}>
                <EmailCard week={viewWeek} />
              </Reveal>
            </div>
          </div>

          {/* источники + ручной ввод */}
          <div className="grid grid-cols-12 gap-4 sm:gap-5">
            <Reveal className="col-span-12 lg:col-span-5" delay={60}>
              <Channels week={viewWeek} prevChannels={prevChannels} />
            </Reveal>
            <Reveal className="col-span-12 lg:col-span-7" delay={140}>
              <ManualEntry
                key={week.id}
                weekLabel={`Неделя ${week.num}`}
                patch={patch}
                totals={totals}
                onAddCampaign={addManualCampaign}
                onRemoveCampaign={removeManualCampaign}
                onSetMetric={setManualMetric}
                onReset={resetManual}
              />
            </Reveal>
          </div>

          {/* кампании */}
          <Reveal delay={60}>
            <Campaigns week={viewWeek} onDelete={removeManualCampaign} />
          </Reveal>
        </main>

        {/* ======= футер ======= */}
        <footer className="relative z-10 border-t border-white/8 py-6 mb-2 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[10.5px] text-dim">
            Источники: GA4 · Яндекс Метрика · AmoCRM · Яндекс Директ · VK Ads
          </p>
          <p className="font-mono text-[10.5px] text-dim">
            обновление каждые 15 мин · <span className="text-mint">пульс-недели.ру</span> · 2025
          </p>
        </footer>
      </div>
    </div>
  );
}
