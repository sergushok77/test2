import type { CSSProperties, ReactNode } from "react";
import type { Totals, Week } from "../data";
import { MONTH_PLAN, pctDelta } from "../data";
import { fmtInt, fmtMoney, fmtPct, fmtRoas } from "../lib";
import { CountUp, Delta, Sparkline } from "../ui";

function Tile({
  label,
  color,
  value,
  delta,
  invert = false,
  spark,
  suffix,
  delay = 0,
}: {
  label: string;
  color: string;
  value: ReactNode;
  delta: number;
  invert?: boolean;
  spark: number[];
  suffix?: string;
  delay?: number;
}) {
  return (
    <div
      className="panel panel-hover panel-notch p-4 flex flex-col gap-1.5 min-h-[148px] rv on"
      style={{ "--notch": color, transitionDelay: `${delay}ms` } as CSSProperties}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-mute">{label}</span>
        <Delta v={delta} invert={invert} />
      </div>
      <div className="font-display text-[21px] xl:text-[23px] font-bold leading-none text-fog mt-1">
        {value}
        {suffix && <span className="text-[13px] text-mute font-medium ml-1">{suffix}</span>}
      </div>
      <div className="mt-auto pt-2">
        <Sparkline data={spark} color={color} w={140} h={30} />
      </div>
    </div>
  );
}

export function KpiSection({
  week,
  totals,
  prev,
  planPct,
  planSum,
}: {
  week: Week;
  totals: Totals;
  prev: Totals;
  planPct: number;
  planSum: number;
}) {
  const dRev = week.days;
  const dailyCpl = dRev.map((x) => x.sp / x.l);
  const dailyRoas = dRev.map((x) => x.rv / x.sp);
  const dailyConv = dRev.map((x) => (x.l / x.s) * 100);

  return (
    <div className="grid grid-cols-12 gap-3 sm:gap-4">
      {/* ---- главная карточка: выручка ---- */}
      <div className="panel panel-hover panel-notch col-span-12 lg:col-span-4 lg:row-span-2 p-5 flex flex-col rv on" style={{ "--notch": "#56d9a0" } as CSSProperties}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-mute">Выручка за неделю</span>
          <Delta v={pctDelta(totals.revenue, prev.revenue)} />
        </div>
        <div className="font-display font-black text-[30px] sm:text-[34px] xl:text-[38px] leading-none text-fog mt-3 tracking-tight">
          <CountUp value={totals.revenue} format={(n) => fmtMoney(n)} />
        </div>
        <div className="mt-4">
          <Sparkline data={dRev.map((x) => x.rv)} color="#56d9a0" w={280} h={74} area />
        </div>
        <div className="mt-4 pt-4 border-t border-white/6 grid grid-cols-2 gap-3">
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.14em] text-dim">Средний чек</div>
            <div className="font-mono text-sm text-fog mt-0.5">
              <CountUp value={totals.aov} format={(n) => fmtMoney(n)} />
            </div>
          </div>
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.14em] text-dim">Сделок</div>
            <div className="font-mono text-sm text-fog mt-0.5">
              <CountUp value={totals.deals} format={(n) => fmtInt(n)} />
            </div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-white/6">
          <div className="flex items-center justify-between text-[10.5px] uppercase tracking-[0.14em] text-dim">
            <span>План ноября</span>
            <span className="font-mono text-mint normal-case tracking-normal text-[11px]">
              <CountUp value={planPct} format={(n) => fmtPct(n, 1)} />
            </span>
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-white/6 overflow-hidden">
            <div
              className="grow h-full rounded-full bg-gradient-to-r from-mint/70 to-mint"
              style={{ width: `${Math.min(100, planPct)}%` }}
            />
          </div>
          <div className="mt-1.5 font-mono text-[10.5px] text-dim">
            <CountUp value={planSum} format={(n) => fmtMoney(n)} /> <span className="text-dim/70">/ {fmtMoney(MONTH_PLAN)}</span>
          </div>
        </div>
      </div>

      {/* ---- плитки ---- */}
      <div className="col-span-6 lg:col-span-2">
        <Tile
          label="Лиды"
          color="#56d9a0"
          value={<CountUp value={totals.leads} format={(n) => fmtInt(n)} />}
          delta={pctDelta(totals.leads, prev.leads)}
          spark={dRev.map((x) => x.l)}
          delay={40}
        />
      </div>
      <div className="col-span-6 lg:col-span-2">
        <Tile
          label="CPL"
          color="#f2b23e"
          value={<CountUp value={totals.cpl} format={(n) => fmtMoney(n)} />}
          delta={pctDelta(totals.cpl, prev.cpl)}
          invert
          spark={dailyCpl}
          delay={80}
        />
      </div>
      <div className="col-span-6 lg:col-span-2">
        <Tile
          label="ROAS"
          color="#5fb9f5"
          value={<CountUp value={totals.roas} format={(n) => fmtRoas(n)} />}
          delta={pctDelta(totals.roas, prev.roas)}
          spark={dailyRoas}
          delay={120}
        />
      </div>
      <div className="col-span-6 lg:col-span-2">
        <Tile
          label="Конверсия"
          color="#f0705a"
          value={<CountUp value={totals.conv} format={(n) => fmtPct(n, 2)} />}
          delta={pctDelta(totals.conv, prev.conv)}
          spark={dailyConv}
          delay={160}
        />
      </div>
    </div>
  );
}
