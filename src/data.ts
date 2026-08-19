/* ============================================================
   Данные дашборда «Пульс недели»
   3 отчётные недели + синтетическая неделя-44 для дельт
   ============================================================ */

export type DayRaw = { d: string; date: string; s: number; l: number; sp: number; rv: number };
export type ChannelId = "organic" | "paid" | "social" | "email" | "direct";

export type Campaign = {
  id: string;
  name: string;
  ch: Exclude<ChannelId, "direct">;
  budget: number;
  spend: number;
  leads: number;
  roas: number;
  status: "active" | "paused";
  trend: number[];
  manual?: boolean;
};

export type EmailStats = {
  sent: number;
  delivered: number;
  open: number; // %
  ctr: number; // %
  unsub: number; // %
};

export type Week = {
  id: string;
  num: number;
  range: string;
  days: DayRaw[];
  split: { s: number[]; l: number[] }[]; // по каналам [organic,paid,social,email,direct] на каждый день
  campaigns: Campaign[];
  email: EmailStats;
};

export const DAY_LABELS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export const CHANNEL_META: Record<ChannelId, { name: string; short: string; color: string }> = {
  organic: { name: "Органика / SEO", short: "Органика", color: "#56d9a0" },
  paid: { name: "Платный трафик", short: "Платный", color: "#f2b23e" },
  social: { name: "Соцсети", short: "Соцсети", color: "#5fb9f5" },
  email: { name: "Email-рассылки", short: "Email", color: "#f0705a" },
  direct: { name: "Прямые заходы", short: "Прямые", color: "#b79cf0" },
};

export const CHANNEL_ORDER: ChannelId[] = ["organic", "paid", "social", "email", "direct"];

export const MONTH_PLAN = 11_200_000;

/* ---------- сырые дни: [сессии, лиды, расход ₽, выручка ₽] ---------- */

const RAW: Record<number, { range: string; days: number[][] }> = {
  47: {
    range: "17 – 23 ноября",
    days: [
      [17820, 168, 86400, 372500],
      [18460, 181, 88100, 401200],
      [19240, 196, 91700, 428900],
      [18050, 172, 84900, 388400],
      [21380, 232, 101200, 562300],
      [16210, 151, 72400, 341800],
      [17240, 164, 82300, 352200],
    ],
  },
  46: {
    range: "10 – 16 ноября",
    days: [
      [16540, 158, 84100, 331200],
      [17120, 165, 86200, 344800],
      [17880, 176, 89300, 361500],
      [16930, 162, 83500, 342100],
      [19460, 205, 96800, 468700],
      [15230, 141, 74200, 322400],
      [18140, 162, 83300, 362900],
    ],
  },
  45: {
    range: "3 – 9 ноября",
    days: [
      [15980, 148, 77200, 302600],
      [16420, 154, 79400, 316400],
      [17240, 163, 81800, 330800],
      [16180, 151, 76900, 312500],
      [18940, 189, 88600, 421900],
      [14820, 133, 69300, 297300],
      [18220, 158, 75000, 336900],
    ],
  },
};

const DATES: Record<number, string[]> = {
  47: ["17.11", "18.11", "19.11", "20.11", "21.11", "22.11", "23.11"],
  46: ["10.11", "11.11", "12.11", "13.11", "14.11", "15.11", "16.11"],
  45: ["03.11", "04.11", "05.11", "06.11", "07.11", "08.11", "09.11"],
};

function buildDays(num: number): DayRaw[] {
  return RAW[num].days.map((r, i) => ({
    d: DAY_LABELS[i],
    date: DATES[num][i],
    s: r[0],
    l: r[1],
    sp: r[2],
    rv: r[3],
  }));
}

/* ---------- детерминированная разбивка по каналам ---------- */

const S_MIX = [0.335, 0.305, 0.21, 0.082]; // сессии: organic, paid, social, email
const L_MIX = [0.26, 0.36, 0.18, 0.14]; // лиды
const SPEND_MIX: Record<ChannelId, number> = {
  organic: 0.13,
  paid: 0.52,
  social: 0.25,
  email: 0.05,
  direct: 0.05,
};

function splitWeek(days: DayRaw[]): Week["split"] {
  return days.map((day, i) => {
    const jit = (k: number) => 1 + 0.05 * Math.sin(i * 1.9 + k * 2.7 + day.s % 7);
    const s4 = S_MIX.map((m, k) => Math.round(day.s * m * jit(k)));
    const l4 = L_MIX.map((m, k) => Math.round(day.l * m * jit(k + 1)));
    const sSum = s4.reduce((a, b) => a + b, 0);
    const lSum = l4.reduce((a, b) => a + b, 0);
    return {
      s: [...s4, Math.max(0, day.s - sSum)],
      l: [...l4, Math.max(0, day.l - lSum)],
    };
  });
}

/* ---------- кампании ---------- */

const CAMPAIGN_BASE: Campaign[] = [
  { id: "c1", name: "Директ · Поиск", ch: "paid", budget: 260000, spend: 248000, leads: 512, roas: 5.9, status: "active", trend: [62, 66, 71, 68, 84, 73, 79] },
  { id: "c2", name: "Директ · РСЯ", ch: "paid", budget: 140000, spend: 129400, leads: 236, roas: 3.4, status: "active", trend: [30, 33, 31, 36, 41, 34, 32] },
  { id: "c3", name: "VK · Ретаргет", ch: "social", budget: 140000, spend: 131200, leads: 198, roas: 4.1, status: "active", trend: [24, 26, 29, 27, 33, 25, 28] },
  { id: "c4", name: "Telegram Ads", ch: "social", budget: 120000, spend: 96400, leads: 121, roas: 2.4, status: "active", trend: [15, 17, 16, 19, 22, 17, 15] },
  { id: "c5", name: "Email · Чёрная пятница", ch: "email", budget: 45000, spend: 41300, leads: 208, roas: 9.8, status: "active", trend: [8, 12, 18, 26, 52, 61, 31] },
  { id: "c6", name: "SEO-контент", ch: "organic", budget: 90000, spend: 88200, leads: 379, roas: 6.4, status: "active", trend: [44, 47, 51, 53, 58, 55, 60] },
  { id: "c7", name: "Посевы у блогеров", ch: "social", budget: 75000, spend: 72100, leads: 86, roas: 0.9, status: "paused", trend: [18, 14, 12, 11, 9, 8, 6] },
];

function scaleCampaigns(k: number, roasK: number): Campaign[] {
  return CAMPAIGN_BASE.map((c) => ({
    ...c,
    budget: Math.round((c.budget * k) / 100) * 100,
    spend: Math.round((c.spend * k) / 100) * 100,
    leads: Math.round(c.leads * k),
    roas: Math.round(c.roas * roasK * 10) / 10,
    trend: c.trend.map((t) => Math.round(t * k)),
  }));
}

/* ---------- email ---------- */

const EMAIL: Record<number, EmailStats> = {
  47: { sent: 43600, delivered: 42180, open: 41.2, ctr: 6.8, unsub: 0.31 },
  46: { sent: 38200, delivered: 36940, open: 36.4, ctr: 5.9, unsub: 0.24 },
  45: { sent: 35400, delivered: 34120, open: 33.8, ctr: 5.2, unsub: 0.22 },
};

/* ---------- сборка недель ---------- */

function makeWeek(num: number, campK: number, roasK: number): Week {
  const days = buildDays(num);
  return {
    id: `w${num}`,
    num,
    range: RAW[num].range,
    days,
    split: splitWeek(days),
    campaigns: scaleCampaigns(campK, roasK),
    email: EMAIL[num],
  };
}

export const WEEKS: Week[] = [makeWeek(45, 0.78, 0.93), makeWeek(46, 0.87, 0.965), makeWeek(47, 1, 1)];

/* синтетическая неделя 44 — только для дельт недели 45 */
export const WEEK_44_TOTALS = (() => {
  const d = buildDays(45);
  const sum = (f: (x: DayRaw) => number) => d.reduce((a, b) => a + f(b), 0);
  return {
    sessions: Math.round(sum((x) => x.s) * 0.93),
    leads: Math.round(sum((x) => x.l) * 0.93),
    spend: Math.round(sum((x) => x.sp) * 0.95),
    revenue: Math.round(sum((x) => x.rv) * 0.92),
  };
})();

export const WEEK_44_SPLIT = (() => {
  const days = buildDays(45).map((x) => ({ ...x, s: Math.round(x.s * 0.93), l: Math.round(x.l * 0.92) }));
  return splitWeek(days);
})();

/* ---------- агрегаты ---------- */

export type Totals = {
  sessions: number;
  leads: number;
  spend: number;
  revenue: number;
  cpl: number;
  roas: number;
  conv: number; // %
  deals: number;
  aov: number;
};

export function getTotals(w: Week): Totals {
  const sum = (f: (x: DayRaw) => number) => w.days.reduce((a, b) => a + f(b), 0);
  const sessions = sum((x) => x.s);
  const leads = sum((x) => x.l);
  const spend = sum((x) => x.sp);
  const revenue = sum((x) => x.rv);
  const deals = Math.round(leads * 0.2468);
  return {
    sessions,
    leads,
    spend,
    revenue,
    cpl: spend / leads,
    roas: revenue / spend,
    conv: (leads / sessions) * 100,
    deals,
    aov: revenue / deals,
  };
}

export type ChannelTotal = {
  id: ChannelId;
  sessions: number;
  leads: number;
  share: number; // % сессий
  cpl: number;
};

export function getChannels(w: Week): ChannelTotal[] {
  const t = getTotals(w);
  return CHANNEL_ORDER.map((id, idx) => {
    const sessions = w.split.reduce((a, d) => a + d.s[idx], 0);
    const leads = w.split.reduce((a, d) => a + d.l[idx], 0);
    return {
      id,
      sessions,
      leads,
      share: (sessions / t.sessions) * 100,
      cpl: (t.spend * SPEND_MIX[id]) / Math.max(1, leads),
    };
  });
}

export type FunnelStage = { label: string; value: number; rate: number | null };

export function getFunnel(w: Week): FunnelStage[] {
  const t = getTotals(w);
  const views = Math.round(t.sessions * 18.79);
  const qualified = Math.round(t.leads * 0.62);
  const stages: Array<[string, number]> = [
    ["Показы рекламы", views],
    ["Клики / сессии", t.sessions],
    ["Лиды", t.leads],
    ["Квалифицированы", qualified],
    ["Сделки", t.deals],
  ];
  return stages.map(([label, value], i) => ({
    label,
    value,
    rate: i === 0 ? null : (value / stages[i - 1][1]) * 100,
  }));
}

export const pctDelta = (cur: number, prev: number) => (cur / prev - 1) * 100;

/* ---------- события для тикера ---------- */

export const EVENTS: string[] = [
  "14:32 — сделка на 12 400 ₽ · Директ / Поиск",
  "14:18 — новый лид · VK Ретаргет, сегмент «повторные»",
  "13:57 — 100-й клик по utm-метке cpd_tg_blackfriday",
  "13:41 — открытие письма «Чёрная пятница» — 41,2%",
  "13:26 — лид из органики · запрос «crm для отдела продаж»",
  "12:58 — лид возвращён в работу · отдел продаж",
  "12:44 — сделка на 8 900 ₽ · Email-цепочка ЧП",
  "12:12 — Директ: ставка «crm система» повышена до 78 ₽",
  "11:47 — всплеск трафика +18% · пост в Telegram-канале",
  "11:20 — отписка от рассылки: 0,31% (в норме)",
  "10:54 — сделка на 21 700 ₽ · Ретаргет, 3-е касание",
  "10:31 — SEO: статья «воронка продаж» вышла в топ-3",
];

/* ============================================================
   Ручной ввод: корректировки недели поверх данных CRM
   ============================================================ */

export type MetricKey = "sessions" | "leads" | "spend" | "revenue";

export const METRIC_META: Record<MetricKey, { label: string; short: string; unit?: string }> = {
  sessions: { label: "Сессии", short: "Сессии" },
  leads: { label: "Лиды", short: "Лиды" },
  spend: { label: "Расход", short: "Расход", unit: "₽" },
  revenue: { label: "Выручка", short: "Выручка", unit: "₽" },
};

export type ManualCampaign = {
  id: string;
  name: string;
  ch: Exclude<ChannelId, "direct">;
  spend: number;
  leads: number;
  revenue: number;
};

export type ManualPatch = {
  metrics: Partial<Record<MetricKey, number>>;
  campaigns: ManualCampaign[];
};

export const EMPTY_PATCH: ManualPatch = { metrics: {}, campaigns: [] };

export const patchSize = (p: ManualPatch) =>
  Object.values(p.metrics).filter((v) => v != null).length + p.campaigns.length;

/** синтетическая динамика по дням для кампании, введённой вручную */
export function synthTrend(leads: number): number[] {
  const wts = [0.7, 0.9, 1.1, 0.8, 1.3, 1.0, 1.2];
  const s = wts.reduce((a, b) => a + b, 0);
  return wts.map((x) => Math.max(0, Math.round((leads * x) / s)));
}

/** пропорционально перераспределить дневные значения под новую сумму */
function rescale(values: number[], target: number): number[] {
  const base = values.reduce((a, b) => a + b, 0);
  if (base <= 0) return values.map(() => Math.round(target / values.length));
  const k = target / base;
  const out = values.map((v) => Math.max(0, Math.round(v * k)));
  const drift = target - out.reduce((a, b) => a + b, 0);
  out[out.length - 1] = Math.max(0, out[out.length - 1] + drift);
  return out;
}

function toCampaign(mc: ManualCampaign): Campaign {
  return {
    id: mc.id,
    name: mc.name,
    ch: mc.ch,
    budget: Math.max(mc.spend, Math.round((mc.spend * 1.15) / 100) * 100),
    spend: mc.spend,
    leads: mc.leads,
    roas: mc.spend > 0 ? Math.round((mc.revenue / mc.spend) * 10) / 10 : 0,
    status: "active",
    trend: synthTrend(mc.leads),
    manual: true,
  };
}

/**
 * Применить ручные корректировки: вернуть копию недели с пересчитанными
 * дневными рядами (KPI, графики, воронка и каналы обновятся автоматически)
 * и добавленными кампаниями.
 */
export function applyPatch(w: Week, patch: ManualPatch): Week {
  if (patchSize(patch) === 0) return w;

  const t = getTotals(w);
  const mSpend = patch.campaigns.reduce((s, c) => s + c.spend, 0);
  const mLeads = patch.campaigns.reduce((s, c) => s + c.leads, 0);
  const mRevenue = patch.campaigns.reduce((s, c) => s + c.revenue, 0);

  const days: DayRaw[] = w.days.map((d) => ({ ...d }));
  const apply = (
    get: (d: DayRaw) => number,
    set: (d: DayRaw, v: number) => void,
    target: number,
  ) => {
    const vals = rescale(
      days.map(get),
      Math.max(0, Math.round(target)),
    );
    days.forEach((d, i) => set(d, vals[i]));
  };

  apply((d) => d.s, (d, v) => (d.s = v), patch.metrics.sessions ?? t.sessions);
  apply((d) => d.l, (d, v) => (d.l = v), patch.metrics.leads ?? t.leads + mLeads);
  apply((d) => d.sp, (d, v) => (d.sp = v), patch.metrics.spend ?? t.spend + mSpend);
  apply(
    (d) => d.rv,
    (d, v) => (d.rv = v),
    patch.metrics.revenue ?? t.revenue + mRevenue,
  );

  return {
    ...w,
    days,
    split: splitWeek(days),
    campaigns: [...w.campaigns, ...patch.campaigns.map(toCampaign)],
  };
}
