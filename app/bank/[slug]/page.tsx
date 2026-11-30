import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BankLogo from "../../bank-logo";
import { commissionLabel } from "../../kredyt-hipoteczny/comparator";
import { getBank, getBanks } from "@/lib/banks";
import { yearsLabel, type Mortgage } from "@/lib/mortgage";
import { mSearch } from "@/lib/mortgage-query";
import { toSearch } from "@/lib/query";
import { monthYear, pct, periodLabel, zl, type Loan } from "@/lib/sp";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getBanks()).map((b) => ({ slug: b.slug }));
}

const pl = (n: number, one: string, few: string, many: string) =>
  `${n} ${n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many}`;

const minBy = <T,>(arr: T[], f: (x: T) => number) => (arr.length ? arr.reduce((a, b) => (f(b) < f(a) ? b : a)) : undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = await getBank(slug);
  if (!b) return {};
  const parts = [b.cash.length && "kredyt gotówkowy", b.consolidation.length && "konsolidacyjny", b.mortgages.length && "hipoteczny"].filter(Boolean);
  const bestCash = minBy(b.cash, (l) => l.aprc);
  return {
    title: `${b.name} - ${parts.join(", ")}: oferty i RRSO (${monthYear()})`,
    description: bestCash
      ? `Aktualne kredyty ${b.name}: ${parts.join(", ")}. RRSO od ${pct(bestCash.aprc)}. Sprawdź ratę, prowizję i całkowity koszt każdej oferty.`
      : `Aktualne kredyty ${b.name}: rata, RRSO, prowizja i całkowity koszt.`,
    alternates: { canonical: `/bank/${slug}` },
  };
}

function LoanRows({ items }: { items: Loan[] }) {
  return (
    <ul className="bank-list">
      {items.map((l) => {
        const s = toSearch({ amount: l.amount, period: l.period });
        return (
          <li key={`${l.type}-${l.id}`}>
            <div className="bank-row-name">
              <Link href={`/kredyt/${l.slug}?${s}`}>
                <strong>{l.name}</strong>
              </Link>
              <span>
                {zl(l.amountMin)} - {zl(l.amountMax)} · do {l.periodMax} mies.
              </span>
            </div>
            <dl className="bank-row-nums">
              <div>
                <dt>RRSO</dt>
                <dd>{pct(l.aprc)}</dd>
              </div>
              <div>
                <dt>
                  Rata ({zl(l.amount)} / {periodLabel(l.period)})
                </dt>
                <dd>{zl(l.installment, 2)}</dd>
              </div>
              <div>
                <dt>Prowizja</dt>
                <dd>{l.commission ? zl(l.commission, 2) : l.commissionPercent ? pct(l.commissionPercent) : "0 zł"}</dd>
              </div>
            </dl>
            <div className="bank-row-cta">
              <a className="btn" href={`/go/${l.slug}?${s}`} target="_blank" rel="nofollow sponsored noopener">
                Złóż wniosek
              </a>
              <Link className="more" href={`/kredyt/${l.slug}?${s}`}>
                Szczegóły
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function MortgageRows({ items }: { items: Mortgage[] }) {
  return (
    <ul className="bank-list">
      {items.map((m) => {
        const s = mSearch({ amount: m.amount, years: m.years, own: 20 });
        return (
          <li key={m.id}>
            <div className="bank-row-name">
              <Link href={`/hipoteka/${m.slug}?${s}`}>
                <strong>{m.name}</strong>
              </Link>
              <span>
                {m.fixed ? `stała stopa${m.fixedMonths ? ` ${Math.round(m.fixedMonths / 12)} lat` : ""}` : "zmienna stopa"}
                {m.crossSelling.length ? ` · wymaga: ${m.crossSelling.join(", ")}` : " · bez dodatkowych produktów"}
              </span>
            </div>
            <dl className="bank-row-nums">
              <div>
                <dt>Marża</dt>
                <dd>{m.margin ? pct(m.margin) : "-"}</dd>
              </div>
              <div>
                <dt>
                  Rata ({zl(m.amount)} / {yearsLabel(m.years)})
                </dt>
                <dd>{zl(m.installment, 2)}</dd>
              </div>
              <div>
                <dt>RRSO</dt>
                <dd>{pct(m.aprc)}</dd>
              </div>
            </dl>
            <div className="bank-row-cta">
              <a className="btn" href={`/go/hipoteka/${m.slug}?${s}`} target="_blank" rel="nofollow sponsored noopener">
                Złóż wniosek
              </a>
              <Link className="more" href={`/hipoteka/${m.slug}?${s}`}>
                Szczegóły
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default async function BankPage({ params }: Props) {
  const { slug } = await params;
  const b = await getBank(slug);
  if (!b) notFound();
  const others = (await getBanks()).filter((x) => x.slug !== slug);
  const all = [...b.cash, ...b.consolidation];
  const bestRrso = minBy(all, (l) => l.aprc);
  const noCommission = all.filter((l) => !l.commission && !l.commissionPercent).length;
  const onStatement = all.filter((l) => l.onStatement).length;
  const lowMargin = minBy(b.mortgages, (m) => m.margin || Infinity);
  const maxAmount = Math.max(0, ...all.map((l) => l.amountMax));
  const total = all.length + b.mortgages.length;

  return (
    <main className="detail">
      <div className="wrap">
        <nav className="crumbs">
          <Link href="/banki">Banki</Link> / <span>{b.name}</span>
        </nav>

        <header className="detail-head">
          <BankLogo src={b.logo} bank={b.name} className="detail-logo" />
          <div>
            <p className="kicker">
              {pl(total, "oferta", "oferty", "ofert")} · aktualizacja co godzinę
            </p>
            <h1>Kredyty {b.name}</h1>
          </div>
        </header>

        <div className="bank-stats">
          {bestRrso && (
            <div>
              <span>Najniższe RRSO</span>
              <strong>{pct(bestRrso.aprc)}</strong>
            </div>
          )}
          {maxAmount > 0 && (
            <div>
              <span>Kredyt gotówkowy do</span>
              <strong>{zl(maxAmount)}</strong>
            </div>
          )}
          {lowMargin?.margin ? (
            <div>
              <span>Marża hipoteczna od</span>
              <strong>{pct(lowMargin.margin)}</strong>
            </div>
          ) : null}
          {all.length > 0 && (
            <div>
              <span>Oferty bez prowizji</span>
              <strong>
                {noCommission} z {all.length}
              </strong>
            </div>
          )}
        </div>

        {b.cash.length > 0 && (
          <section className="bank-sec">
            <h2>Kredyty gotówkowe {b.name}</h2>
            <LoanRows items={b.cash} />
          </section>
        )}
        {b.consolidation.length > 0 && (
          <section className="bank-sec">
            <h2>Kredyty konsolidacyjne {b.name}</h2>
            <LoanRows items={b.consolidation} />
          </section>
        )}
        {b.mortgages.length > 0 && (
          <section className="bank-sec">
            <h2>Kredyty hipoteczne {b.name}</h2>
            <MortgageRows items={b.mortgages} />
          </section>
        )}

        <section className="rep bank-about">
          <h2>{b.name} na tle innych banków</h2>
          <p>
            {b.name} ma obecnie w ofercie:{" "}
            {[
              b.cash.length && pl(b.cash.length, "kredyt gotówkowy", "kredyty gotówkowe", "kredytów gotówkowych"),
              b.consolidation.length && pl(b.consolidation.length, "kredyt konsolidacyjny", "kredyty konsolidacyjne", "kredytów konsolidacyjnych"),
              b.mortgages.length && pl(b.mortgages.length, "kredyt hipoteczny", "kredyty hipoteczne", "kredytów hipotecznych"),
            ]
              .filter(Boolean)
              .join(", ")}
            .
            {bestRrso ? ` Najniższe RRSO wśród kredytów gotówkowych i konsolidacyjnych to ${pct(bestRrso.aprc)} w ofercie ${bestRrso.name}.` : ""}
            {onStatement ? ` ${onStatement === 1 ? "Jedna oferta pozwala" : `Oferty z możliwością wniosku na oświadczenie: ${onStatement}. Pozwalają`} złożyć wniosek na oświadczenie, bez zaświadczenia o dochodach.` : ""}
          </p>
          <p>
            Same parametry banku to jednak nie wszystko. Najtańszy kredyt zależy od kwoty i okresu, dlatego zanim złożysz
            wniosek, porównaj {b.name} z innymi bankami w <Link href="/">porównywarce pożyczek</Link>
            {b.mortgages.length ? (
              <>
                {" "}
                albo w <Link href="/kredyt-hipoteczny">porównywarce kredytów hipotecznych</Link>
              </>
            ) : null}
            .
          </p>
        </section>

        {others.length > 0 && (
          <section className="popular bank-others">
            <h2>Inne banki</h2>
            <ul className="chips">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/bank/${o.slug}`}>{o.name}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
