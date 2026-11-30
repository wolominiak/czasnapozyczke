import { clampAmount, clampPeriod, DEFAULT_AMOUNT, DEFAULT_PERIOD, type Query, type SortKey } from "./sp";

export type SP = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseQuery(sp: SP, base?: { amount: number; period: number }): Query {
  const kwota = one(sp.kwota);
  const okres = one(sp.okres);
  const typ = one(sp.typ);
  const sort = one(sp.sort);
  return {
    amount: kwota ? clampAmount(parseInt(kwota, 10)) : base?.amount ?? DEFAULT_AMOUNT,
    period: okres ? clampPeriod(parseInt(okres, 10)) : base?.period ?? DEFAULT_PERIOD,
    type: typ === "gotowkowy" || typ === "konsolidacyjny" ? typ : "wszystkie",
    sort: (["koszt", "rata", "rrso"].includes(sort ?? "") ? sort : "koszt") as SortKey,
    noCommission: one(sp.bezprowizji) === "1",
    onStatement: one(sp.oswiadczenie) === "1",
  };
}

export function toSearch(q: Query): string {
  const p = new URLSearchParams();
  p.set("kwota", String(q.amount));
  p.set("okres", String(q.period));
  if (q.type && q.type !== "wszystkie") p.set("typ", q.type);
  if (q.sort && q.sort !== "koszt") p.set("sort", q.sort);
  if (q.noCommission) p.set("bezprowizji", "1");
  if (q.onStatement) p.set("oswiadczenie", "1");
  return p.toString();
}
