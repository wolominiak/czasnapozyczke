import type { Metadata } from "next";
import Link from "next/link";
import BankLogo from "../bank-logo";
import { getBanks } from "@/lib/banks";
import { pct } from "@/lib/sp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Banki - kredyty gotówkowe, konsolidacyjne i hipoteczne",
  description: "Lista banków z aktualnymi ofertami kredytów. Zobacz wszystkie kredyty wybranego banku: RRSO, ratę, prowizję i marżę.",
  alternates: { canonical: "/banki" },
};

export default async function BanksPage() {
  const banks = await getBanks();
  return (
    <main className="blog">
      <section className="blog-head">
        <div className="wrap">
          <p className="kicker">Banki</p>
          <h1>Kredyty według banków</h1>
          <p className="lead">Wszystkie aktualne oferty kredytowe wybranego banku w jednym miejscu.</p>
        </div>
      </section>
      <div className="wrap">
        <ul className="post-grid bank-grid">
          {banks.map((b) => {
            const loans = [...b.cash, ...b.consolidation];
            const best = loans.length ? Math.min(...loans.map((l) => l.aprc)) : 0;
            const margin = b.mortgages.length ? Math.min(...b.mortgages.map((m) => m.margin || Infinity)) : 0;
            return (
              <li key={b.slug}>
                <Link href={`/bank/${b.slug}`} className="post-card bank-card">
                  <BankLogo src={b.logo} bank={b.name} className="offer-logo" />
                  <h2>{b.name}</h2>
                  <p>
                    {[
                      b.cash.length && `gotówkowe: ${b.cash.length}`,
                      b.consolidation.length && `konsolidacyjne: ${b.consolidation.length}`,
                      b.mortgages.length && `hipoteczne: ${b.mortgages.length}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <span className="post-meta">
                    {best ? `RRSO od ${pct(best)}` : ""}
                    {best && margin && Number.isFinite(margin) ? " · " : ""}
                    {margin && Number.isFinite(margin) ? `marża od ${pct(margin)}` : ""}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
