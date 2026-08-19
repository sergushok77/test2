import { useRef, useState } from "react";
import type { ChannelId, ManualCampaign, ManualPatch, MetricKey, Totals } from "../data";
import { CHANNEL_META, CHANNEL_ORDER, METRIC_META, patchSize } from "../data";
import { fmtInt, fmtMoney } from "../lib";
import { ChannelIcon, IcCheck, IcTrash, Panel } from "../ui";

/* ---------- разбор чисел из строки ---------- */

const parseNum = (s: string): number => {
  const n = Math.round(+s.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

const newId = () =>
  `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

/* ---------- поле числа ---------- */

function NumField({
  label,
  value,
  onChange,
  placeholder,
  suffix,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  suffix?: string;
  error?: string;
}) {
  return (
    <div>
      <label className="lbl">{label}</label>
      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className={`field ${suffix ? "pr-9" : ""} ${error ? "field-err" : ""}`}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value.replace(/[^\d\s.,]/g, ""))}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-dim pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
      {error && <p className="err">{error}</p>}
    </div>
  );
}

/* ---------- форма кампании ---------- */

const CH_OPTIONS = CHANNEL_ORDER.filter(
  (c): c is Exclude<ChannelId, "direct"> => c !== "direct",
);

function CampaignForm({ onAdd }: { onAdd: (c: ManualCampaign) => void }) {
  const [name, setName] = useState("");
  const [ch, setCh] = useState<(typeof CH_OPTIONS)[number]>("paid");
  const [spend, setSpend] = useState("");
  const [leads, setLeads] = useState("");
  const [revenue, setRevenue] = useState("");
  const [errors, setErrors] = useState<{ name?: string; spend?: string; leads?: string }>({});
  const [shake, setShake] = useState(0);
  const [saved, setSaved] = useState(false);
  const timer = useRef(0);

  const pSpend = parseNum(spend);
  const pRevenue = parseNum(revenue);
  const roasPreview = pSpend > 0 ? pRevenue / pSpend : null;

  const submit = () => {
    const errs: typeof errors = {};
    if (name.trim().length < 3) errs.name = "Название — минимум 3 символа";
    if (pSpend <= 0) errs.spend = "Укажите расход больше 0";
    if (parseNum(leads) <= 0) errs.leads = "Укажите число лидов";
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setShake((k) => k + 1);
      return;
    }
    onAdd({
      id: newId(),
      name: name.trim(),
      ch,
      spend: pSpend,
      leads: parseNum(leads),
      revenue: Math.max(0, pRevenue),
    });
    setName("");
    setSpend("");
    setLeads("");
    setRevenue("");
    setErrors({});
    setSaved(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaved(false), 1600);
  };

  return (
    <div key={shake} className={shake > 0 ? "shake" : ""}>
      <div className="grid grid-cols-2 gap-x-3 gap-y-3.5">
        <div className="col-span-2">
          <label className="lbl">Название кампании</label>
          <input
            type="text"
            autoComplete="off"
            className={`field ${errors.name ? "field-err" : ""}`}
            value={name}
            placeholder="Например: VK · Новогодний ретаргет"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
          {errors.name && <p className="err">{errors.name}</p>}
        </div>

        <div>
          <label className="lbl">Канал</label>
          <div className="relative">
            <select
              className="field appearance-none pr-8 cursor-pointer"
              value={ch}
              onChange={(e) => setCh(e.target.value as (typeof CH_OPTIONS)[number])}
            >
              {CH_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {CHANNEL_META[c].name}
                </option>
              ))}
            </select>
            <svg
              viewBox="0 0 10 6"
              className="w-2.5 h-1.5 absolute right-3 top-1/2 -translate-y-1/2 text-dim pointer-events-none"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="m1 1 4 4 4-4" />
            </svg>
          </div>
        </div>

        <NumField label="Расход" value={spend} onChange={setSpend} placeholder="120 000" suffix="₽" error={errors.spend} />
        <NumField label="Лиды" value={leads} onChange={setLeads} placeholder="180" error={errors.leads} />
        <NumField label="Выручка · опционально" value={revenue} onChange={setRevenue} placeholder="450 000" suffix="₽" />

        <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 pt-0.5">
          <span className="font-mono text-[11px] text-dim tabular-nums">
            {roasPreview != null ? (
              <>
                ROAS ≈{" "}
                <span className={roasPreview >= 4 ? "text-mint" : roasPreview >= 2 ? "text-amber" : "text-coral"}>
                  {roasPreview.toFixed(1).replace(".", ",")}×
                </span>
              </>
            ) : (
              "расход + лиды обязательны"
            )}
          </span>
          <button
            onClick={submit}
            className={`btn-coral ${saved ? "btn-ok" : ""}`}
            type="button"
          >
            {saved ? (
              <>
                <IcCheck className="w-3.5 h-3.5" /> Добавлено
              </>
            ) : (
              "Добавить кампанию"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- форма показателей ---------- */

const METRIC_KEYS: MetricKey[] = ["sessions", "leads", "spend", "revenue"];

function MetricsForm({
  patch,
  totals,
  onSetMetric,
}: {
  patch: ManualPatch;
  totals: Totals;
  onSetMetric: (k: MetricKey, v: number | null) => void;
}) {
  const [vals, setVals] = useState<Record<MetricKey, string>>(() => ({
    sessions: patch.metrics.sessions != null ? String(patch.metrics.sessions) : "",
    leads: patch.metrics.leads != null ? String(patch.metrics.leads) : "",
    spend: patch.metrics.spend != null ? String(patch.metrics.spend) : "",
    revenue: patch.metrics.revenue != null ? String(patch.metrics.revenue) : "",
  }));
  const [saved, setSaved] = useState(false);
  const timer = useRef(0);

  const placeholders: Record<MetricKey, string> = {
    sessions: fmtInt(totals.sessions),
    leads: fmtInt(totals.leads),
    spend: String(Math.round(totals.spend)),
    revenue: String(Math.round(totals.revenue)),
  };

  const apply = () => {
    METRIC_KEYS.forEach((k) => {
      const raw = vals[k].trim();
      onSetMetric(k, raw === "" ? null : Math.max(0, parseNum(raw)));
    });
    setSaved(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaved(false), 1600);
  };

  const clear = () => {
    setVals({ sessions: "", leads: "", spend: "", revenue: "" });
    METRIC_KEYS.forEach((k) => onSetMetric(k, null));
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-3.5">
        {METRIC_KEYS.map((k) => (
          <NumField
            key={k}
            label={`${METRIC_META[k].label} за неделю`}
            value={vals[k]}
            onChange={(v) => setVals((s) => ({ ...s, [k]: v }))}
            placeholder={placeholders[k]}
            suffix={METRIC_META[k].unit}
          />
        ))}
        <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 pt-0.5">
          <span className="text-[11px] text-dim leading-snug">
            Пустое поле — оставить расчётное значение CRM
          </span>
          <div className="flex items-center gap-2">
            <button onClick={clear} className="btn-ghost" type="button">
              Очистить
            </button>
            <button onClick={apply} className={`btn-coral ${saved ? "btn-ok" : ""}`} type="button">
              {saved ? (
                <>
                  <IcCheck className="w-3.5 h-3.5" /> Применено
                </>
              ) : (
                "Применить к неделе"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- сам блок ---------- */

export function ManualEntry({
  weekLabel,
  patch,
  totals,
  onAddCampaign,
  onRemoveCampaign,
  onSetMetric,
  onReset,
}: {
  weekLabel: string;
  patch: ManualPatch;
  totals: Totals;
  onAddCampaign: (c: ManualCampaign) => void;
  onRemoveCampaign: (id: string) => void;
  onSetMetric: (k: MetricKey, v: number | null) => void;
  onReset: () => void;
}) {
  const [mode, setMode] = useState<"campaign" | "metrics">("campaign");
  const count = patchSize(patch);
  const metricEntries = METRIC_KEYS.filter((k) => patch.metrics[k] != null);

  const fmtMetric = (k: MetricKey) =>
    METRIC_META[k].unit === "₽" ? fmtMoney(patch.metrics[k] ?? 0) : fmtInt(patch.metrics[k] ?? 0);

  return (
    <Panel
      title="Ручной ввод данных"
      dot="#f0705a"
      notch
      className="h-full flex flex-col"
      aside={
        <span className="flex items-center gap-2">
          {count > 0 && (
            <span className="chip-hand">
              {count} {count === 1 ? "правка" : count < 5 ? "правки" : "правок"}
            </span>
          )}
          <span className="font-mono text-[10.5px] text-dim">сохраняется в браузере</span>
        </span>
      }
    >
      <div className="px-5 pb-4 flex-1">
        {/* переключатель режима */}
        <div className="seg mb-4" role="tablist" aria-label="Режим ручного ввода">
          <button
            role="tab"
            aria-selected={mode === "campaign"}
            className={mode === "campaign" ? "on" : ""}
            onClick={() => setMode("campaign")}
            type="button"
          >
            Кампания
          </button>
          <button
            role="tab"
            aria-selected={mode === "metrics"}
            className={mode === "metrics" ? "on" : ""}
            onClick={() => setMode("metrics")}
            type="button"
          >
            Показатели недели
          </button>
        </div>

        {mode === "campaign" ? (
          <CampaignForm onAdd={onAddCampaign} />
        ) : (
          <MetricsForm patch={patch} totals={totals} onSetMetric={onSetMetric} />
        )}
      </div>

      {/* внесённые записи */}
      {count > 0 && (
        <div className="border-t border-white/6 px-5 py-4 rounded-b-[14px] bg-white/[0.015]">
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <span className="font-display text-[10px] font-bold tracking-[0.2em] uppercase text-mute">
              Внесено за {weekLabel.toLowerCase()}
            </span>
            <button onClick={onReset} className="btn-ghost btn-ghost-sm" type="button">
              <IcTrash className="w-3 h-3" /> Сбросить всё
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {metricEntries.map((k) => (
              <span key={k} className="entry-chip">
                <span className="text-dim">{METRIC_META[k].short}:</span>
                <span className="text-fog font-semibold">{fmtMetric(k)}</span>
                <button
                  onClick={() => onSetMetric(k, null)}
                  title={`Убрать корректировку «${METRIC_META[k].label}»`}
                  className="entry-x"
                  type="button"
                >
                  <svg viewBox="0 0 8 8" className="w-2 h-2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                    <path d="m1.5 1.5 5 5m0-5-5 5" />
                  </svg>
                </button>
              </span>
            ))}
            {patch.campaigns.map((c) => (
              <span key={c.id} className="entry-chip">
                <span style={{ color: CHANNEL_META[c.ch].color }}>
                  <ChannelIcon id={c.ch} className="w-3 h-3" />
                </span>
                <span className="text-fog font-semibold max-w-[150px] truncate">{c.name}</span>
                <span className="text-dim font-mono text-[10px]">{fmtInt(c.leads)} лидов</span>
                <button
                  onClick={() => onRemoveCampaign(c.id)}
                  title={`Удалить кампанию «${c.name}»`}
                  className="entry-x"
                  type="button"
                >
                  <svg viewBox="0 0 8 8" className="w-2 h-2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                    <path d="m1.5 1.5 5 5m0-5-5 5" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* если правок нет — мягкая подсказка */}
      {count === 0 && (
        <div className="border-t border-white/6 px-5 py-3 flex items-center gap-2.5 text-[11.5px] text-dim">
          <span className="w-1.5 h-1.5 rounded-full bg-mint/70 pulse-dot" />
          Корректировок нет — показатели {weekLabel.toLowerCase()} идут из CRM без изменений
        </div>
      )}
    </Panel>
  );
}
