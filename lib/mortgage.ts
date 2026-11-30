// Kredyty hipoteczne z API System Partnerski Bankier.pl (osobny token: SP_TOKEN_KREDYTY_HIPOTECZNE)
import { dashes, fetchRaw, slugify } from "./sp";

export const M_AMOUNT_MIN = 50000;
export const M_AMOUNT_MAX = 3000000;
export const M_YEARS = [10, 15, 20, 25, 30, 35];
export const M_DEFAULT = { amount: 400000, years: 30, own: 20 }; // own = wkład własny w %

export type MSort = "rata" | "koszt" | "rrso" | "marza";

export type MQuery = {
  amount: number;
  years: number;
  own: number; // wkład własny w % wartości nieruchomości
  sort?: MSort;
  fixed?: boolean;
  noCross?: boolean;
};

type RawMortgage = {
  product_name: string;
  bank_name: string;
  product_id: number;
  amount?: number | string;
  property_value?: number | string;
  period?: number | string;
  logo_url?: string;
  logo_url_format?: string;
  entity?: string[];
  repayment_type?: string;
  commission_min?: number | string | null;
  commission_max?: number | string | null;
  remarks?: string;
  income_sources?: string[];
  representative_example?: string;
  lead_url?: string;
  margin?: number | string;
  apr?: number | string;
  nominal_interest_rate?: number | string;
  max_credit_period?: number | string;
  first_installment?: number | string;
  total_amount?: number | string;
  cross_selling?: number | boolean;
  cross_selling_list?: string[];
  purposes?: string[];
  insurance?: boolean;
  fixed_rate?: boolean;
  fixed_rate_period_months?: number | null;
  description?: string;
};

export type Mortgage = {
  id: number;
  slug: string;
  bank: string;
  name: string;
  logo: string;
  amount: number;
  propertyValue: number;
  years: number;
  maxYears: number;
  aprc: number;
  rate: number;
  margin: number;
  installment: number;
  total: number;
  cost: number;
  commissionMin: number;
  commissionMax: number;
  repayment: string;
  fixed: boolean;
  fixedMonths: number;
  insurance: boolean;
  crossSelling: string[];
  purposes: string[];
  incomes: string[];
  remarks: string;
  description: string;
  example: string;
  leadPath: string;
};

const num = (v: unknown): number => {
  if (v === null || v === undefined || v === "") return 0;
  const n = typeof v === "number" ? v : parseFloat(String(v).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => dashes(String(x))).filter(Boolean) : []);
const text = (v: unknown): string =>
  dashes(String(v ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")).replace(/\s+/g, " ").trim();

export function clampMAmount(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return M_DEFAULT.amount;
  return Math.min(M_AMOUNT_MAX, Math.max(M_AMOUNT_MIN, Math.round(n / 1000) * 1000));
}
export function clampYears(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return M_DEFAULT.years;
  return Math.min(35, Math.max(5, Math.round(n)));
}
export function clampOwn(n: number): number {
  if (!Number.isFinite(n) || n < 0) return M_DEFAULT.own;
  return Math.min(80, Math.max(5, Math.round(n)));
}
export function propertyValue(amount: number, own: number): number {
  return Math.round(amount / (1 - own / 100) / 1000) * 1000;
}

function normalize(r: RawMortgage, q: MQuery): Mortgage {
  const amount = num(r.amount) || q.amount;
  const total = num(r.total_amount);
  return {
    id: r.product_id,
    slug: slugify(`${r.bank_name} ${r.product_name}`),
    bank: dashes(r.bank_name),
    name: dashes(r.product_name),
    logo: r.logo_url ?? r.logo_url_format ?? "",
    amount,
    propertyValue: num(r.property_value) || propertyValue(q.amount, q.own),
    years: num(r.period) || q.years,
    maxYears: num(r.max_credit_period),
    aprc: num(r.apr),
    rate: num(r.nominal_interest_rate),
    margin: num(r.margin),
    installment: num(r.first_installment),
    total,
    cost: total ? Math.max(0, total - amount) : 0,
    commissionMin: num(r.commission_min),
    commissionMax: num(r.commission_max),
    repayment: dashes(r.repayment_type ?? ""),
    fixed: !!r.fixed_rate,
    fixedMonths: num(r.fixed_rate_period_months),
    insurance: !!r.insurance,
    crossSelling: list(r.cross_selling_list),
    purposes: list(r.purposes),
    incomes: list(r.income_sources),
    remarks: text(r.remarks),
    description: text(r.description),
    example: text(r.representative_example),
    leadPath: r.lead_url ?? "",
  };
}

export async function getMortgages(q: MQuery): Promise<Mortgage[]> {
  const amount = clampMAmount(q.amount);
  const years = clampYears(q.years);
  const own = clampOwn(q.own);
  const value = propertyValue(amount, own);
  const token = process.env.SP_TOKEN_KREDYTY_HIPOTECZNE;

  let raw: RawMortgage[] = [];
  if (token) {
    raw = await fetchRaw<RawMortgage>(token, `amount=${amount}&period=${years}&property_value=${value}&own_contribution=${value - amount}`);
  } else if (process.env.SP_MOCK === "1") {
    raw = mock(amount, years, value);
  } else {
    console.warn("Brak SP_TOKEN_KREDYTY_HIPOTECZNE - zwracam pustą listę");
  }

  const seen = new Set<number>();
  const slugs = new Set<string>();
  let out: Mortgage[] = [];
  for (const r of raw) {
    if (seen.has(r.product_id)) continue;
    seen.add(r.product_id);
    const m = normalize(r, { ...q, amount, years, own });
    if (slugs.has(m.slug)) m.slug = `${m.slug}-${m.id}`;
    slugs.add(m.slug);
    out.push(m);
  }
  out = out.filter((m) => m.installment > 0 && (!m.maxYears || years <= m.maxYears));
  if (q.fixed) out = out.filter((m) => m.fixed);
  if (q.noCross) out = out.filter((m) => m.crossSelling.length === 0);

  const sort = q.sort ?? "rata";
  out.sort((a, b) => {
    if (sort === "koszt") return a.cost - b.cost;
    if (sort === "rrso") return a.aprc - b.aprc;
    if (sort === "marza") return a.margin - b.margin;
    return a.installment - b.installment || a.aprc - b.aprc;
  });
  return out;
}

export async function getMortgageBySlug(slug: string, q?: MQuery): Promise<Mortgage | undefined> {
  const tries: MQuery[] = [];
  if (q) tries.push(q);
  tries.push({ amount: M_DEFAULT.amount, years: M_DEFAULT.years, own: M_DEFAULT.own }, { amount: 300000, years: 25, own: 20 });
  for (const t of tries) {
    const hit = (await getMortgages(t)).find((m) => m.slug === slug);
    if (hit) return hit;
  }
  return undefined;
}

export function mLeadUrl(m: Mortgage): string {
  const login = process.env.SP_LOGIN;
  if (!login || !m.leadPath) return "";
  return `https://${login}.produktyfinansowe.pl${m.leadPath}`;
}

export function yearsLabel(y: number): string {
  if (y === 1) return "1 rok";
  const last = y % 10;
  const teen = y % 100 >= 12 && y % 100 <= 14;
  return `${y} ${last >= 2 && last <= 4 && !teen ? "lata" : "lat"}`;
}

// ---------- strony SEO "kredyt hipoteczny X zł na Y lat" ----------

export const M_SEO_AMOUNTS = [200000, 250000, 300000, 350000, 400000, 450000, 500000, 600000, 700000, 800000, 1000000];
export const M_SEO_YEARS = [20, 25, 30, 35];

export function mPresetSlug(amount: number, years: number): string {
  return `${amount}-zl-na-${years}-lat`;
}
export function parseMPreset(slug: string): { amount: number; years: number } | null {
  const m = slug.match(/^(\d{5,7})-zl-na-(\d{1,2})-lat$/);
  if (!m) return null;
  const amount = parseInt(m[1], 10);
  const years = parseInt(m[2], 10);
  if (amount < M_AMOUNT_MIN || amount > M_AMOUNT_MAX || years < 5 || years > 35) return null;
  return { amount, years };
}
export function mSeoPresets() {
  return M_SEO_AMOUNTS.flatMap((a) => M_SEO_YEARS.map((y) => ({ amount: a, years: y })));
}

// ---------- dane testowe (tylko SP_MOCK=1 bez tokenu) ----------

function mock(amount: number, years: number, value: number): RawMortgage[] {
  const banks: [string, string, number, number, boolean, number, string[]][] = [
    ["PKO Bank Polski", "Własny Kąt hipoteczny", 1.89, 5.75, false, 0, ["ROR z wpływem wynagrodzenia"]],
    ["ING Bank Śląski", "Kredyt hipoteczny ze stałą stopą", 1.7, 6.69, true, 60, []],
    ["mBank", "mHipoteka", 1.99, 6.89, false, 0, ["ROR", "karta kredytowa"]],
    ["Santander Bank Polska", "Kredyt hipoteczny Stały Procent", 1.79, 6.95, true, 60, ["ubezpieczenie nieruchomości"]],
    ["Bank Pekao", "Kredyt hipoteczny", 2.05, 6.5, false, 0, []],
  ];
  return banks.map(([bank, name, margin, rate, fixed, fm, cross], i) => {
    const r = rate / 100 / 12;
    const n = years * 12;
    const inst = (amount * r) / (1 - Math.pow(1 + r, -n));
    const aprc = rate + 0.35 + cross.length * 0.1;
    return {
      product_id: 2000 + i,
      bank_name: bank,
      product_name: name,
      amount,
      property_value: value,
      period: years,
      margin,
      apr: Math.round(aprc * 100) / 100,
      nominal_interest_rate: rate,
      max_credit_period: 35,
      first_installment: Math.round(inst * 100) / 100,
      total_amount: Math.round(inst * n),
      cross_selling: cross.length ? 1 : 0,
      cross_selling_list: cross,
      purposes: ["zakup mieszkania lub domu", "budowa domu", "refinansowanie"],
      income_sources: ["umowa o pracę", "działalność gospodarcza", "emerytura"],
      repayment_type: "stałe lub malejące",
      insurance: cross.includes("ubezpieczenie nieruchomości"),
      fixed_rate: fixed,
      fixed_rate_period_months: fixed ? fm : null,
      commission_min: 0,
      commission_max: i === 2 ? 2 : 0,
      remarks: "",
      description: "Dane testowe do podglądu lokalnego.",
      representative_example: `RRSO ${aprc.toFixed(2).replace(".", ",")}%, kwota kredytu ${amount} zł, okres ${years} lat, oprocentowanie ${String(rate).replace(".", ",")}%. Dane testowe.`,
      lead_url: `/e/lead/${2000 + i}?source=api-hipoteki`,
    };
  });
}
