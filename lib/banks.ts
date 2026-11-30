// Strony banków: wszystkie oferty jednego banku z trzech API w jednym miejscu
import { getMortgages, M_DEFAULT, type Mortgage } from "./mortgage";
import { getLoans, slugify, type Loan } from "./sp";

// "Bank Pekao S.A." i "Bank Pekao" to ten sam bank
export function bankKey(name: string): string {
  return slugify(name.replace(/\bS\.?\s?A\.?$/i, "").replace(/\bspółka akcyjna\b/i, "").trim());
}

export type Bank = {
  slug: string;
  name: string;
  logo: string;
  cash: Loan[];
  consolidation: Loan[];
  mortgages: Mortgage[];
};

// Kredyty gotówkowe pobieramy dla kilku kwot, żeby złapać też produkty z wysoką kwotą minimalną
const LOAN_PROBES: [number, number][] = [
  [10000, 24],
  [50000, 84],
  [3000, 12],
  [150000, 120],
];

export async function getBanks(): Promise<Bank[]> {
  const seen = new Set<string>();
  const loans: Loan[] = [];
  for (const [amount, period] of LOAN_PROBES) {
    for (const l of await getLoans({ amount, period })) {
      const k = `${l.type}-${l.id}`;
      if (seen.has(k)) continue;
      seen.add(k);
      loans.push(l);
    }
  }
  const mortgages = await getMortgages({ amount: M_DEFAULT.amount, years: M_DEFAULT.years, own: M_DEFAULT.own });

  const map = new Map<string, Bank>();
  const get = (name: string, logo: string) => {
    const slug = bankKey(name);
    let b = map.get(slug);
    if (!b) {
      b = { slug, name: name.replace(/\s+S\.?\s?A\.?$/i, ""), logo, cash: [], consolidation: [], mortgages: [] };
      map.set(slug, b);
    }
    if (!b.logo && logo) b.logo = logo;
    return b;
  };
  for (const l of loans) {
    const b = get(l.bank, l.logo);
    (l.type === "konsolidacyjny" ? b.consolidation : b.cash).push(l);
  }
  for (const m of mortgages) get(m.bank, m.logo).mortgages.push(m);

  return [...map.values()].sort(
    (a, b) =>
      b.cash.length + b.consolidation.length + b.mortgages.length - (a.cash.length + a.consolidation.length + a.mortgages.length) ||
      a.name.localeCompare(b.name, "pl"),
  );
}

export async function getBank(slug: string): Promise<Bank | undefined> {
  return (await getBanks()).find((b) => b.slug === slug);
}
