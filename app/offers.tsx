import Link from "next/link";
import BankLogo from "./bank-logo";
import { pct, typeLabel, zl, type Loan, type Query } from "@/lib/sp";
import { toSearch } from "@/lib/query";
import { bankKey } from "@/lib/banks";

export default function Offers({ loans, q }: { loans: Loan[]; q: Query }) {
  if (!loans.length) {
    return (
      <div className="empty">
        <strong>Brak ofert dla tych ustawień.</strong>
        <p>Spróbuj zmienić kwotę albo okres spłaty lub wyłącz dodatkowe filtry. Część banków ma minimalną kwotę lub maksymalny okres.</p>
      </div>
    );
  }
  const s = toSearch(q);
  const cheapest = Math.min(...loans.map((l) => l.cost));
  const lowestRate = Math.min(...loans.map((l) => l.installment));

  return (
    <ol className="offers">
      {loans.map((l, i) => {
        const tags: string[] = [];
        if (l.cost === cheapest) tags.push("Najniższy koszt");
        if (l.installment === lowestRate && l.cost !== cheapest) tags.push("Najniższa rata");
        return (
          <li key={`${l.type}-${l.id}`} className={`offer ${i === 0 ? "first" : ""}`}>
            <div className="offer-head">
              <span className="rank num">{String(i + 1).padStart(2, "0")}</span>
              <BankLogo src={l.logo} bank={l.bank} className="offer-logo" />
              <div className="offer-name">
                <Link href={`/kredyt/${l.slug}?${s}`}>
                  <strong>{l.name}</strong>
                </Link>
                <span>
                  <Link href={`/bank/${bankKey(l.bank)}`} className="bank-link">{l.bank}</Link> · {typeLabel(l.type)}
                </span>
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
                <dt>Rata miesięczna</dt>
                <dd className="num">{zl(l.installment, 2)}</dd>
              </div>
              <div>
                <dt>RRSO</dt>
                <dd className="num">{pct(l.aprc)}</dd>
              </div>
              <div>
                <dt>Całkowity koszt</dt>
                <dd className="num">{zl(l.cost, 2)}</dd>
              </div>
              <div>
                <dt>Prowizja</dt>
                <dd className="num">{l.commission ? zl(l.commission, 2) : l.commissionPercent ? pct(l.commissionPercent) : "0 zł"}</dd>
              </div>
            </dl>

            <div className="offer-cta">
              <a className="btn" href={`/go/${l.slug}?${s}`} target="_blank" rel="nofollow sponsored noopener">
                Złóż wniosek
              </a>
              <Link className="more" href={`/kredyt/${l.slug}?${s}`}>
                Szczegóły
              </Link>
            </div>

            <ul className="offer-flags">
              <li className={l.commission === 0 && l.commissionPercent === 0 ? "yes" : "no"}>bez prowizji</li>
              <li className={l.onStatement ? "yes" : "no"}>na oświadczenie</li>
              <li className={l.noSpouse ? "yes" : "no"}>bez zgody małżonka</li>
              <li className={l.noInsurance ? "yes" : "no"}>bez ubezpieczenia</li>
            </ul>

            {l.example && (
              <details className="example">
                <summary>Przykład reprezentatywny</summary>
                <p>{l.example}</p>
              </details>
            )}
          </li>
        );
      })}
    </ol>
  );
}
