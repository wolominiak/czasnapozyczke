// Integracja z API produktowym System Partnerski Bankier.pl - kredyty gotówkowe i konsolidacyjne
// Dokumentacja: https://api.systempartnerski.pl/publishers/financial-products-api/help

const API_URL = "https://api.systempartnerski.pl/publishers/financial-products-api/getdata";
const REVALIDATE_SECONDS = 3600; // każda kombinacja kwota/okres jest cache'owana na godzinę

export const AMOUNT_MIN = 1000;
export const AMOUNT_MAX = 250000;
export const PERIODS = [6, 12, 18, 24, 36, 48, 60, 72, 84, 96, 108, 120];
export const DEFAULT_AMOUNT = 10000;
export const DEFAULT_PERIOD = 24;

export type LoanType = "gotowkowy" | "konsolidacyjny";
export type SortKey = "koszt" | "rata" | "rrso";

type RawLoan = {
  logo_url?: string;
  logo_url_format?: string;
  aprc?: number | string | null;
  total_amount?: number | string | null;
  first_installment?: number | string | null;
  product_name: string;
  bank_name: string;
  product_id: number;
  commission_amount?: number | string | null;
  commission_percent?: number | string | null;
  type_of_installments?: string | null;
  without_protection?: boolean | number | null;
  loan_for_a_statement?: boolean | number | null;
  without_spouse_agree?: boolean | number | null;
  insurance?: unknown;
  cross_selling?: boolean | number | null;
  period?: number | string | null;
  amount?: number | string | null;
  lead_url?: string;
  representative_example?: string | null;
  nominal_interest_rate?: number | string | null;
  amount_min?: number | string | null;
  amount_max?: number | string | null;
  period_min?: number | string | null;
  period_max?: number | string | null;
  product_type?: string;
};

export type Loan = {
  id: number;
  slug: string;
  type: LoanType;
  bank: string;
  bankSlug: string;
  name: string;
  logo: string;
  amount: number;
  period: number;
  aprc: number; // RRSO w %
  rate: number; // oprocentowanie nominalne w %
  installment: number;
  total: number;
  cost: number; // total - amount
  commission: number;
  commissionPercent: number;
  installments: string;
  noInsurance: boolean;
  onStatement: boolean; // na oświadczenie, bez zaświadczenia o dochodach
  noSpouse: boolean;
  noCrossSell: boolean;
  amountMin: number;
  amountMax: number;
  periodMin: number;
  periodMax: number;
  example: string;
  leadPath: string;
};

export type Query = {
  amount: number;
  period: number;
  type?: LoanType | "wszystkie";
  sort?: SortKey;
  noCommission?: boolean;
  onStatement?: boolean;
};

const num = (v: unknown): number => {
  if (v === null || v === undefined || v === "") return 0;
  const n = typeof v === "number" ? v : parseFloat(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};
const bool = (v: unknown): boolean => v === true || v === 1 || v === "1" || v === "True" || v === "true";

// Bez długich myślników w treści strony
export function dashes(s: string): string {
  return s.replace(/[–—]/g, "-");
}

function stripHtml(s: string): string {
  return s
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(s: string): string {
  const map: Record<string, string> = { ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" };
  return s
    .toLowerCase()
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalize(raw: RawLoan, q: Query, forced?: LoanType): Loan {
  const amount = num(raw.amount) || q.amount;
  const period = num(raw.period) || q.period;
  const total = num(raw.total_amount);
  const type: LoanType =
    forced ?? (raw.product_type === "kredyt_konsolidacyjny" ? "konsolidacyjny" : "gotowkowy");
  return {
    id: raw.product_id,
    slug: slugify(`${raw.bank_name} ${raw.product_name}`),
    type,
    bank: dashes(raw.bank_name),
    bankSlug: slugify(raw.bank_name),
    name: dashes(raw.product_name),
    logo: raw.logo_url ?? raw.logo_url_format ?? "",
    amount,
    period,
    aprc: num(raw.aprc),
    rate: num(raw.nominal_interest_rate),
    installment: num(raw.first_installment),
    total,
    cost: total ? Math.max(0, total - amount) : 0,
    commission: num(raw.commission_amount),
    commissionPercent: num(raw.commission_percent),
    installments: dashes(raw.type_of_installments ?? "równe"),
    noInsurance: !raw.insurance || (Array.isArray(raw.insurance) && raw.insurance.length === 0),
    onStatement: bool(raw.loan_for_a_statement),
    noSpouse: bool(raw.without_spouse_agree),
    noCrossSell: bool(raw.cross_selling),
    amountMin: num(raw.amount_min),
    amountMax: num(raw.amount_max),
    periodMin: num(raw.period_min),
    periodMax: num(raw.period_max),
    example: dashes(stripHtml(raw.representative_example ?? "")),
    leadPath: raw.lead_url ?? "",
  };
}

export async function fetchRaw<T = RawLoan>(token: string, query: string): Promise<T[]> {
  const url = `${API_URL}?${query}`;
  try {
    const res = await fetch(url, {
      headers: { "X-Auth-Token": token, Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) {
      console.error("System Partnerski API error", res.status, url);
      return [];
    }
    const data = await res.json();
    return Array.isArray(data) ? (data as T[]) : [];
  } catch (e) {
    console.error("System Partnerski API fetch failed", e);
    return [];
  }
}

export function clampAmount(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return DEFAULT_AMOUNT;
  return Math.min(AMOUNT_MAX, Math.max(AMOUNT_MIN, Math.round(n / 100) * 100));
}

export function clampPeriod(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return DEFAULT_PERIOD;
  return Math.min(120, Math.max(3, Math.round(n)));
}

// Pobiera oferty dla podanej kwoty i okresu. Każdy rodzaj ma w panelu osobne API i osobny token:
// SP_TOKEN_KREDYTY (gotówkowe) i SP_TOKEN_KREDYTY_KONSOLIDACYJNE (konsolidacyjne).
export async function getLoans(q: Query): Promise<Loan[]> {
  const amount = clampAmount(q.amount);
  const period = clampPeriod(q.period);
  const sources: [string | undefined, LoanType][] = [
    [process.env.SP_TOKEN_KREDYTY, "gotowkowy"],
    [process.env.SP_TOKEN_KREDYTY_KONSOLIDACYJNE, "konsolidacyjny"],
  ];
  const active = sources.filter((s): s is [string, LoanType] => !!s[0]);

  let raw: [RawLoan, LoanType | undefined][] = [];
  if (active.length) {
    const qs = `amount=${amount}&period=${period}`;
    raw = (
      await Promise.all(
        active.map(async ([t, type]) => (await fetchRaw(t, qs)).map((r) => [r, type] as [RawLoan, LoanType])),
      )
    ).flat();
  } else if (process.env.SP_MOCK === "1") {
    raw = mockLoans(amount, period).map((r) => [r, undefined]);
  } else {
    console.warn("Brak SP_TOKEN_KREDYTY - zwracam pustą listę");
  }

  const seen = new Set<string>();
  const slugs = new Set<string>();
  let list: Loan[] = [];
  for (const [r, forced] of raw) {
    const l = normalize(r, { ...q, amount, period }, forced);
    const key = `${l.type}-${r.product_id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (slugs.has(l.slug)) l.slug = `${l.slug}-${l.id}`;
    slugs.add(l.slug);
    list.push(l);
  }

  // oferta musi obsługiwać wybraną kwotę i okres, a API musi zwrócić wyliczenie
  list = list.filter(
    (l) =>
      l.installment > 0 &&
      (!l.amountMin || amount >= l.amountMin) &&
      (!l.amountMax || amount <= l.amountMax) &&
      (!l.periodMin || period >= l.periodMin) &&
      (!l.periodMax || period <= l.periodMax),
  );
  if (q.type && q.type !== "wszystkie") list = list.filter((l) => l.type === q.type);
  if (q.noCommission) list = list.filter((l) => l.commission === 0 && l.commissionPercent === 0);
  if (q.onStatement) list = list.filter((l) => l.onStatement);

  const sort = q.sort ?? "koszt";
  list.sort((a, b) => {
    if (sort === "rata") return a.installment - b.installment;
    if (sort === "rrso") return a.aprc - b.aprc;
    return a.cost - b.cost || a.aprc - b.aprc;
  });
  return list;
}

// Szczegóły produktu - szukamy po slugu na domyślnych parametrach, a jeśli produkt ich nie obsługuje, w kilku innych
export async function getLoanBySlug(slug: string, amount?: number, period?: number): Promise<Loan | undefined> {
  const tries: [number, number][] = [];
  if (amount && period) tries.push([amount, period]);
  tries.push([DEFAULT_AMOUNT, DEFAULT_PERIOD], [20000, 48], [50000, 84], [3000, 12], [100000, 120]);
  for (const [a, p] of tries) {
    const hit = (await getLoans({ amount: a, period: p })).find((l) => l.slug === slug);
    if (hit) return hit;
  }
  return undefined;
}

export function leadUrl(l: Loan): string {
  const login = process.env.SP_LOGIN;
  if (!login || !l.leadPath) return "";
  return `https://${login}.produktyfinansowe.pl${l.leadPath}`;
}

// ---------- formatowanie ----------

export function zl(n: number, digits = 0): string {
  return `${n.toLocaleString("pl-PL", { minimumFractionDigits: digits, maximumFractionDigits: digits })} zł`;
}

export function pct(n: number): string {
  return `${n.toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

export function periodLabel(m: number): string {
  if (m % 12 === 0) {
    const y = m / 12;
    if (y === 1) return "1 rok";
    const last = y % 10;
    const teen = y % 100 >= 12 && y % 100 <= 14;
    return `${y} ${last >= 2 && last <= 4 && !teen ? "lata" : "lat"}`;
  }
  return monthsLabel(m);
}

export function monthsLabel(m: number): string {
  if (m === 1) return "1 miesiąc";
  const last = m % 10;
  const teen = m % 100 >= 12 && m % 100 <= 14;
  return `${m} ${last >= 2 && last <= 4 && !teen ? "miesiące" : "miesięcy"}`;
}

export function typeLabel(t: LoanType): string {
  return t === "konsolidacyjny" ? "Kredyt konsolidacyjny" : "Kredyt gotówkowy";
}

const MONTHS_NOM = [
  "styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec",
  "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień",
];

export function monthYear(): string {
  const [y, m] = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit" })
    .format(new Date())
    .split("-");
  return `${MONTHS_NOM[parseInt(m, 10) - 1]} ${y}`;
}

// ---------- strony SEO "pożyczka X zł na Y" ----------

export const SEO_AMOUNTS = [1000, 2000, 3000, 5000, 10000, 15000, 20000, 30000, 50000, 70000, 100000, 150000, 200000];
export const SEO_PERIODS = [12, 24, 36, 48, 60, 84, 120];

export function presetSlug(amount: number, period: number): string {
  return `${amount}-zl-na-${period}-miesiecy`;
}

export function parsePreset(slug: string): { amount: number; period: number } | null {
  const m = slug.match(/^(\d{3,6})-zl-na-(\d{1,3})-miesiecy$/);
  if (!m) return null;
  const amount = parseInt(m[1], 10);
  const period = parseInt(m[2], 10);
  if (amount < AMOUNT_MIN || amount > AMOUNT_MAX || period < 3 || period > 120) return null;
  return { amount, period };
}

export function seoPresets(): { amount: number; period: number }[] {
  const out: { amount: number; period: number }[] = [];
  for (const a of SEO_AMOUNTS) {
    for (const p of SEO_PERIODS) {
      if (a <= 3000 && p > 36) continue; // małe kwoty na długie okresy nikt nie szuka
      if (a >= 100000 && p < 48) continue;
      out.push({ amount: a, period: p });
    }
  }
  return out;
}

// ---------- dane testowe (tylko gdy SP_MOCK=1 i brak tokenu, do podglądu lokalnego) ----------

function mockLoans(amount: number, period: number): RawLoan[] {
  const banks: [string, string, number, number, number, string][] = [
    ["Bank Pekao", "Pożyczka Ekspresowa", 9.8, 0, 1, "kredyt_gotowkowy"],
    ["mBank", "Kredyt gotówkowy online", 11.2, 0, 0, "kredyt_gotowkowy"],
    ["Santander Bank Polska", "Kredyt Gotówkowy", 12.49, 3.99, 0, "kredyt_gotowkowy"],
    ["Alior Bank", "Kredyt konsolidacyjny", 10.4, 1.99, 1, "kredyt_konsolidacyjny"],
    ["VeloBank", "Pożyczka bez prowizji", 13.9, 0, 1, "kredyt_gotowkowy"],
    ["Citi Handlowy", "Pożyczka gotówkowa", 8.99, 6.5, 0, "kredyt_gotowkowy"],
  ];
  return banks.map(([bank, name, rate, comm, stmt, type], i) => {
    const r = rate / 100 / 12;
    const principal = amount * (1 + comm / 100);
    const inst = (principal * r) / (1 - Math.pow(1 + r, -period));
    const total = inst * period;
    const aprc = (Math.pow(1 + r, 12) - 1) * 100 + comm / (period / 12);
    return {
      product_id: 1000 + i,
      bank_name: bank,
      product_name: name,
      aprc: Math.round(aprc * 100) / 100,
      nominal_interest_rate: rate,
      first_installment: Math.round(inst * 100) / 100,
      total_amount: Math.round(total * 100) / 100,
      commission_amount: Math.round((amount * comm) / 100),
      commission_percent: comm,
      type_of_installments: "równe",
      loan_for_a_statement: !!stmt,
      without_spouse_agree: true,
      insurance: null,
      cross_selling: 0,
      amount,
      period,
      amount_min: 1000,
      amount_max: 200000,
      period_min: 6,
      period_max: 120,
      product_type: type,
      lead_url: `/e/lead/${1000 + i}?source=api-gotowki`,
      representative_example: `RRSO wynosi ${aprc.toFixed(2).replace(".", ",")}%, całkowita kwota kredytu ${amount} zł, całkowita kwota do zapłaty ${total.toFixed(2).replace(".", ",")} zł, oprocentowanie zmienne ${String(rate).replace(".", ",")}%, całkowity koszt kredytu ${(total - amount).toFixed(2).replace(".", ",")} zł, ${period} równych rat miesięcznych po ${inst.toFixed(2).replace(".", ",")} zł. Przykład dla danych testowych.`,
    };
  });
}
