import Link from "next/link";
import BankLogo from "../bank-logo";
import MortgageFilters from "./filters";
import { getMortgages, propertyValue, yearsLabel, type Mortgage, type MQuery } from "@/lib/mortgage";
import { mSearch } from "@/lib/mortgage-query";
import { pct, zl } from "@/lib/sp";
import { bankKey } from "@/lib/banks";

export function commissionLabel(m: Mortgage): string {
  if (!m.commissionMin && !m.commissionMax) return "0%";
  if (m.commissionMin === m.commissionMax || !m.commissionMax) return pct(m.commissionMin);
  return `${pct(m.commissionMin)} - ${pct(m.commissionMax)}`;
}

function List({ items, q }: { items: Mortgage[]; q: MQuery }) {
  if (!items.length) {
    return (
      <div className="empty">
        <strong>Brak ofert dla tych ustawień.</strong>
        <p>Zmień wkład własny lub okres spłaty albo wyłącz filtry. Część banków wymaga co najmniej 20% wkładu własnego.</p>
      </div>
    );
  }
  const s = mSearch(q);
  const lowest = Math.min(...items.map((m) => m.installment));
  const cheapest = Math.min(...items.map((m) => m.cost || Infinity));
  return (
    <ol className="offers">
      {items.map((m, i) => {
        const tags: string[] = [];
        if (m.installment === lowest) tags.push("Najniższa rata");
        if (m.cost && m.cost === cheapest && m.installment !== lowest) tags.push("Najniższy koszt");
        if (m.fixed) tags.push(m.fixedMonths ? `Stała stopa ${Math.round(m.fixedMonths / 12)} lat` : "Stała stopa");
        return (
          <li key={m.id} className={`offer ${i === 0 ? "first" : ""}`}>
            <div className="offer-head">
              <span className="rank num">{String(i + 1).padStart(2, "0")}</span>
              <BankLogo src={m.logo} bank={m.bank} className="offer-logo" />
              <div className="offer-name">
                <Link href={`/hipoteka/${m.slug}?${s}`}>
                  <strong>{m.name}</strong>
                </Link>
                <Link href={`/bank/${bankKey(m.bank)}`} className="bank-link">{m.bank}</Link>
                {tags.length > 0 && (
                  <span className="tags">
                    {tags.map((t) => (
                      <em key={t}>{t}</em>
                    ))}
                  </span>
                )}
              </div>
            </div>
            <dl className="offer-nums">
              <div className="big">
                <dt>Pierwsza rata</dt>
                <dd>{zl(m.installment, 2)}</dd>
              </div>
              <div>
                <dt>RRSO</dt>
                <dd>{pct(m.aprc)}</dd>
              </div>
              <div>
                <dt>Marża</dt>
                <dd>{m.margin ? pct(m.margin) : "-"}</dd>
              </div>
              <div>
                <dt>Prowizja</dt>
                <dd>{commissionLabel(m)}</dd>
              </div>
            </dl>
            <div className="offer-cta">
              <a className="btn" href={`/go/hipoteka/${m.slug}?${s}`} target="_blank" rel="nofollow sponsored noopener">
                Złóż wniosek
              </a>
              <Link className="more" href={`/hipoteka/${m.slug}?${s}`}>
                Szczegóły
              </Link>
            </div>
            <ul className="offer-flags">
              <li className={m.crossSelling.length === 0 ? "yes" : "no"}>bez dodatkowych produktów</li>
              <li className={!m.insurance ? "yes" : "no"}>bez obowiązkowego ubezpieczenia</li>
              <li className={m.fixed ? "yes" : "no"}>stała stopa</li>
              {m.crossSelling.length > 0 && <li className="info">wymaga: {m.crossSelling.join(", ")}</li>}
            </ul>
            {m.example && (
              <details className="example">
                <summary>Przykład reprezentatywny</summary>
                <p>{m.example}</p>
              </details>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default async function MortgageComparator({ q, title, lead }: { q: MQuery; title: React.ReactNode; lead: string }) {
  const items = await getMortgages(q);
  const best = items[0];
  const value = propertyValue(q.amount, q.own);
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="kicker">Porównywarka kredytów hipotecznych</p>
            <h1>{title}</h1>
            <p className="lead">{lead}</p>
            <ul className="trust">
              <li>
                <b>Rata, marża i RRSO</b> dla Twojej kwoty i wkładu własnego, w jednym zestawieniu.
              </li>
              <li>
                <b>Widzisz, co bank każe dokupić</b> - konto, kartę czy ubezpieczenie.
              </li>
              <li>
                <b>Oferty banków z aktualnych tabel,</b> odświeżane co godzinę.
              </li>
            </ul>
          </div>
          <div className="hero-calc">
            <MortgageFilters initial={q} count={items.length} />
          </div>
        </div>
      </section>
      <section className="results" id="oferty">
        <div className="wrap">
          {best && (
            <div className="best">
              <div>
                <span className="best-k">
                  Najniższa rata dla {zl(q.amount)} na {yearsLabel(q.years)} (nieruchomość {zl(value)})
                </span>
                <strong>
                  {best.bank}: {zl(best.installment, 2)} miesięcznie
                </strong>
              </div>
              {best.total > 0 && (
                <div className="best-cost">
                  <span>oddasz łącznie</span>
                  <strong>{zl(best.total)}</strong>
                </div>
              )}
            </div>
          )}
          <List items={items} q={q} />
          <p className="fine">
            Wyliczenia pochodzą z aktualnych tabel banków. Rata przy zmiennym
            oprocentowaniu zmienia się razem ze stawką referencyjną (np. WIBOR). Ostateczne warunki zależą od oceny zdolności
            kredytowej i wyceny nieruchomości.
          </p>
        </div>
      </section>
    </>
  );
}
