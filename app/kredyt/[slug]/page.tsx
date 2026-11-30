import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BankLogo from "../../bank-logo";
import { getLoanBySlug, getLoans, monthsLabel, pct, periodLabel, typeLabel, zl } from "@/lib/sp";
import { bankKey } from "@/lib/banks";
import { parseQuery, toSearch, type SP } from "@/lib/query";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const l = await getLoanBySlug(slug);
  if (!l) return { title: "Oferta niedostępna" };
  return {
    title: `${l.bank} ${l.name} - RRSO ${pct(l.aprc)}, kalkulator raty`,
    description: `${typeLabel(l.type)} ${l.name} w ${l.bank}: kwota od ${zl(l.amountMin)} do ${zl(l.amountMax)}, okres do ${monthsLabel(l.periodMax)}. Sprawdź ratę i całkowity koszt.`,
    alternates: { canonical: `/kredyt/${slug}` },
  };
}

export default async function LoanPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const q = parseQuery(await searchParams);
  const exact = (await getLoans({ amount: q.amount, period: q.period })).find((x) => x.slug === slug);
  const l = exact ?? (await getLoanBySlug(slug));
  if (!l) notFound();
  const s = toSearch({ ...q, amount: l.amount, period: l.period });
  const share = l.total ? Math.round((l.amount / l.total) * 100) : 100;

  // ten sam produkt dla kilku typowych okresów
  const variants = await Promise.all(
    [12, 24, 36, 48, 60, 84, 120]
      .filter((p) => (!l.periodMin || p >= l.periodMin) && (!l.periodMax || p <= l.periodMax))
      .map(async (p) => (await getLoans({ amount: l.amount, period: p })).find((x) => x.slug === slug)),
  );

  return (
    <main className="detail">
      <div className="wrap">
        <nav className="crumbs">
          <Link href={`/?${s}`}>Porównywarka</Link> / <Link href={`/bank/${bankKey(l.bank)}`}>{l.bank}</Link>
        </nav>

        {!exact && (
          <p className="note">
            Ta oferta nie obejmuje {zl(q.amount)} na {periodLabel(q.period)}. Pokazujemy wyliczenie dla{" "}
            {zl(l.amount)} na {periodLabel(l.period)}.
          </p>
        )}

        <header className="detail-head">
          <BankLogo src={l.logo} bank={l.bank} className="detail-logo" />
          <div>
            <p className="kicker">{typeLabel(l.type)} · {l.bank}</p>
            <h1>{l.name}</h1>
          </div>
        </header>

        <div className="detail-grid">
          <section className="sheet">
            <h2>
              {zl(l.amount)} na {periodLabel(l.period)}
            </h2>
            <div className="sheet-big">
              <span>Rata miesięczna</span>
              <strong className="num">{zl(l.installment, 2)}</strong>
            </div>
            <div className="bar" aria-hidden>
              <i style={{ width: `${share}%` }} />
            </div>
            <div className="bar-legend">
              <span><i className="k1" /> pożyczasz {zl(l.amount)}</span>
              <span><i className="k2" /> koszt {zl(l.cost, 2)}</span>
            </div>
            <dl className="facts">
              <div><dt>RRSO</dt><dd className="num">{pct(l.aprc)}</dd></div>
              <div><dt>Oprocentowanie nominalne</dt><dd className="num">{l.rate ? pct(l.rate) : "-"}</dd></div>
              <div><dt>Prowizja</dt><dd className="num">{l.commission ? zl(l.commission, 2) : "0 zł"}{l.commissionPercent ? ` (${pct(l.commissionPercent)})` : ""}</dd></div>
              <div><dt>Całkowita kwota do zapłaty</dt><dd className="num">{zl(l.total, 2)}</dd></div>
              <div><dt>Raty</dt><dd>{l.installments}</dd></div>
              <div><dt>Kwota</dt><dd className="num">{zl(l.amountMin)} - {zl(l.amountMax)}</dd></div>
              <div><dt>Okres</dt><dd className="num">{l.periodMin} - {l.periodMax} mies.</dd></div>
            </dl>
            <a className="btn btn-wide" href={`/go/${l.slug}?${s}`} target="_blank" rel="nofollow sponsored noopener">
              Złóż wniosek w {l.bank}
            </a>
            <p className="fine">Wniosek wypełniasz na stronie banku. Bank oceni Twoją zdolność kredytową.</p>
          </section>

          <aside>
            <h2>Warunki</h2>
            <ul className="offer-flags col">
              <li className={l.commission === 0 && l.commissionPercent === 0 ? "yes" : "no"}>bez prowizji</li>
              <li className={l.onStatement ? "yes" : "no"}>na oświadczenie o dochodach</li>
              <li className={l.noSpouse ? "yes" : "no"}>bez zgody małżonka</li>
              <li className={l.noInsurance ? "yes" : "no"}>bez obowiązkowego ubezpieczenia</li>
              <li className={l.noCrossSell ? "yes" : "no"}>bez dodatkowych produktów</li>
            </ul>

            {variants.filter(Boolean).length > 1 && (
              <>
                <h2>Rata dla {zl(l.amount)} przy innym okresie</h2>
                <table className="variants">
                  <thead>
                    <tr><th>Okres</th><th>Rata</th><th>Koszt</th></tr>
                  </thead>
                  <tbody>
                    {variants.map((v) =>
                      v ? (
                        <tr key={v.period} className={v.period === l.period ? "on" : ""}>
                          <td>{periodLabel(v.period)}</td>
                          <td className="num">{zl(v.installment, 2)}</td>
                          <td className="num">{zl(v.cost, 2)}</td>
                        </tr>
                      ) : null,
                    )}
                  </tbody>
                </table>
              </>
            )}
          </aside>
        </div>

        {l.example && (
          <section className="rep">
            <h2>Przykład reprezentatywny</h2>
            <p>{l.example}</p>
          </section>
        )}
      </div>
    </main>
  );
}
