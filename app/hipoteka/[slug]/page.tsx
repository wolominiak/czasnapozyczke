import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BankLogo from "../../bank-logo";
import { commissionLabel } from "../../kredyt-hipoteczny/comparator";
import { getMortgageBySlug, getMortgages, yearsLabel } from "@/lib/mortgage";
import { mSearch, parseMQuery } from "@/lib/mortgage-query";
import { bankKey } from "@/lib/banks";
import type { SP } from "@/lib/query";
import { pct, zl } from "@/lib/sp";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const m = await getMortgageBySlug(slug);
  if (!m) return { title: "Oferta niedostępna" };
  return {
    title: `${m.bank} ${m.name} - marża ${pct(m.margin)}, RRSO ${pct(m.aprc)}`,
    description: `Kredyt hipoteczny ${m.name} w ${m.bank}: marża ${pct(m.margin)}, RRSO ${pct(m.aprc)}, okres do ${yearsLabel(m.maxYears || 35)}. Sprawdź ratę dla swojej kwoty.`,
    alternates: { canonical: `/hipoteka/${slug}` },
  };
}

export default async function MortgageDetail({ params, searchParams }: Props) {
  const { slug } = await params;
  const q = parseMQuery(await searchParams);
  const exact = (await getMortgages({ amount: q.amount, years: q.years, own: q.own })).find((x) => x.slug === slug);
  const m = exact ?? (await getMortgageBySlug(slug));
  if (!m) notFound();
  const s = mSearch(q);
  const share = m.total ? Math.round((m.amount / m.total) * 100) : 100;

  const variants = await Promise.all(
    [20, 25, 30, 35]
      .filter((y) => !m.maxYears || y <= m.maxYears)
      .map(async (y) => (await getMortgages({ amount: m.amount, years: y, own: q.own })).find((x) => x.slug === slug)),
  );

  return (
    <main className="detail">
      <div className="wrap">
        <nav className="crumbs">
          <Link href={`/kredyt-hipoteczny?${s}`}>Kredyty hipoteczne</Link> / <Link href={`/bank/${bankKey(m.bank)}`}>{m.bank}</Link>
        </nav>
        {!exact && (
          <p className="note">
            Ta oferta nie obejmuje wybranych parametrów. Pokazujemy wyliczenie dla {zl(m.amount)} na {yearsLabel(m.years)}.
          </p>
        )}
        <header className="detail-head">
          <BankLogo src={m.logo} bank={m.bank} className="detail-logo" />
          <div>
            <p className="kicker">Kredyt hipoteczny · {m.bank}</p>
            <h1>{m.name}</h1>
          </div>
        </header>

        <div className="detail-grid">
          <section className="sheet">
            <h2>
              {zl(m.amount)} na {yearsLabel(m.years)}
            </h2>
            <div className="sheet-big">
              <span>Pierwsza rata</span>
              <strong>{zl(m.installment, 2)}</strong>
            </div>
            {m.total > 0 && (
              <>
                <div className="bar" aria-hidden>
                  <i style={{ width: `${share}%` }} />
                </div>
                <div className="bar-legend">
                  <span><i className="k1" /> kredyt {zl(m.amount)}</span>
                  <span><i className="k2" /> koszt {zl(m.cost)}</span>
                </div>
              </>
            )}
            <dl className="facts">
              <div><dt>RRSO</dt><dd>{pct(m.aprc)}</dd></div>
              <div><dt>Oprocentowanie</dt><dd>{m.rate ? pct(m.rate) : "-"}{m.fixed ? " (stałe)" : ""}</dd></div>
              <div><dt>Marża</dt><dd>{m.margin ? pct(m.margin) : "-"}</dd></div>
              {m.fixed && m.fixedMonths > 0 && <div><dt>Okres stałej stopy</dt><dd>{yearsLabel(Math.round(m.fixedMonths / 12))}</dd></div>}
              <div><dt>Prowizja</dt><dd>{commissionLabel(m)}</dd></div>
              {m.total > 0 && <div><dt>Całkowita kwota do zapłaty</dt><dd>{zl(m.total)}</dd></div>}
              <div><dt>Wartość nieruchomości</dt><dd>{zl(m.propertyValue)}</dd></div>
              {m.repayment && <div><dt>Raty</dt><dd>{m.repayment}</dd></div>}
              {m.maxYears > 0 && <div><dt>Maksymalny okres</dt><dd>{yearsLabel(m.maxYears)}</dd></div>}
            </dl>
            <a className="btn btn-wide" href={`/go/hipoteka/${m.slug}?${s}`} target="_blank" rel="nofollow sponsored noopener">
              Złóż wniosek w {m.bank}
            </a>
            <p className="fine">Wniosek wypełniasz na stronie banku. Bank oceni zdolność kredytową i wyceni nieruchomość.</p>
          </section>

          <aside>
            <h2>Co trzeba dokupić</h2>
            {m.crossSelling.length ? (
              <ul className="plain">{m.crossSelling.map((x) => <li key={x}>{x}</li>)}</ul>
            ) : (
              <p className="ok">Bank nie wymaga dodatkowych produktów.</p>
            )}
            {m.purposes.length > 0 && (
              <>
                <h2>Na co</h2>
                <ul className="plain">{m.purposes.map((x) => <li key={x}>{x}</li>)}</ul>
              </>
            )}
            {m.incomes.length > 0 && (
              <>
                <h2>Akceptowane dochody</h2>
                <ul className="plain">{m.incomes.map((x) => <li key={x}>{x}</li>)}</ul>
              </>
            )}
            {variants.filter(Boolean).length > 1 && (
              <>
                <h2>Rata przy innym okresie</h2>
                <table className="variants">
                  <thead><tr><th>Okres</th><th>Rata</th><th>Koszt</th></tr></thead>
                  <tbody>
                    {variants.map((v) =>
                      v ? (
                        <tr key={v.years} className={v.years === m.years ? "on" : ""}>
                          <td>{yearsLabel(v.years)}</td>
                          <td>{zl(v.installment, 2)}</td>
                          <td>{v.cost ? zl(v.cost) : "-"}</td>
                        </tr>
                      ) : null,
                    )}
                  </tbody>
                </table>
              </>
            )}
          </aside>
        </div>

        {(m.description || m.remarks) && (
          <section className="rep">
            <h2>Opis oferty</h2>
            {m.description && <p>{m.description}</p>}
            {m.remarks && <p>{m.remarks}</p>}
          </section>
        )}
        {m.example && (
          <section className="rep">
            <h2>Przykład reprezentatywny</h2>
            <p>{m.example}</p>
          </section>
        )}
      </div>
    </main>
  );
}
