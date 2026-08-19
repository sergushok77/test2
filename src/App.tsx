import { useMemo, useState } from "react";
import type { ChannelId, Totals } from "./data";
import {
  CHANNEL_META,
  CHANNEL_ORDER,
  MONTH_PLAN,
  WEEKS,
  WEEK_44_SPLIT,
  WEEK_44_TOTALS,
  getChannels,
  getTotals,
} from "./data";
import { fmtCompact, fmtPct } from "./lib";
import { CountUp, IcBolt, IcCoin, IcMegaphone, Reveal } from "./ui";
import { TopBar } from "./components/TopBar";
import { KpiSection } from "./components/Kpi";
import { MainChart } from "./components/MainChart";
import { EmailCard, Funnel } from "./components/Panels";
import { Channels } from "./components/Channels";
import { Campaigns } from "./components/Campaigns";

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

export default function App() {
  const [weekIdx, setWeekIdx] = useState(WEEKS.length - 1);
  const week = WEEKS[weekIdx];

  const totals = useMemo(() => getTotals(week), [week]);
  const prevTotals = weekIdx > 0 ? getTotals(WEEKS[weekIdx - 1]) : TOTALS_44;
  const prevChannels = weekIdx > 0 ? getChannels(WEEKS[weekIdx - 1]) : CHANNELS_44;

  const planSum = WEEKS.slice(0, weekIdx + 1).reduce((a, w) => a + getTotals(w).revenue, 0);
  const planPct = (planSum / MONTH_PLAN) * 100;

  const insights = useMemo(() => {
    const bestDay = week.days.reduce((a, b) => (b.rv > a.rv ? b : a), week.days[0]);
    const dayShare = (bestDay.rv / totals.revenue) * 100;
    const leadByCh = CHANNEL_ORDER.map((id, idx) => ({
      id,
      leads: week.split.reduce((a, d) => a + d.l[idx], 0),
    }));
    const topCh = leadByCh.reduce((a, b) => (b.leads > a.leads ? b : a), leadByCh[0]);
    const topCamp = week.campaigns.reduce((a, b) => (b.roas > a.roas ? b : a), week.campaigns[0]);
    return { bestDay, dayShare, topCh, topCamp };
  }, [week, totals]);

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
            <KpiSection week={week} totals={totals} prev={prevTotals} planPct={planPct} planSum={planSum} />
          </Reveal>

          {/* инсайты */}
          <Reveal delay={80}>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-dim mr-1">Инсайты недели</span>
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
              <MainChart week={week} />
            </Reveal>
            <div className="col-span-12 lg:col-span-4 flex flex-col gap-4 sm:gap-5">
              <Reveal delay={140} className="flex-1 flex flex-col [&>div]:flex-1">
                <Funnel week={week} />
              </Reveal>
              <Reveal delay={200}>
                <EmailCard week={week} />
              </Reveal>
            </div>
          </div>

          {/* источники + кампании */}
          <div className="grid grid-cols-12 gap-4 sm:gap-5">
            <Reveal className="col-span-12 lg:col-span-5" delay={60}>
              <Channels week={week} prevChannels={prevChannels} />
            </Reveal>
            <Reveal className="col-span-12 lg:col-span-7" delay={140}>
              <Campaigns week={week} />
            </Reveal>
          </div>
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
