import { clampMAmount, clampOwn, clampYears, M_DEFAULT, type MQuery, type MSort } from "./mortgage";
import type { SP } from "./query";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseMQuery(sp: SP, base?: { amount: number; years: number }): MQuery {
  const kwota = one(sp.kwota);
  const lata = one(sp.lata);
  const wklad = one(sp.wklad);
  const sort = one(sp.sort);
  return {
    amount: kwota ? clampMAmount(parseInt(kwota, 10)) : base?.amount ?? M_DEFAULT.amount,
    years: lata ? clampYears(parseInt(lata, 10)) : base?.years ?? M_DEFAULT.years,
    own: wklad ? clampOwn(parseInt(wklad, 10)) : M_DEFAULT.own,
    sort: (["rata", "koszt", "rrso", "marza"].includes(sort ?? "") ? sort : "rata") as MSort,
    fixed: one(sp.stala) === "1",
    noCross: one(sp.bezdodatkow) === "1",
  };
}

export function mSearch(q: MQuery): string {
  const p = new URLSearchParams();
  p.set("kwota", String(q.amount));
  p.set("lata", String(q.years));
  p.set("wklad", String(q.own));
  if (q.sort && q.sort !== "rata") p.set("sort", q.sort);
  if (q.fixed) p.set("stala", "1");
  if (q.noCross) p.set("bezdodatkow", "1");
  return p.toString();
}
