import Filters from "./filters";
import Offers from "./offers";
import { getLoans, periodLabel, zl, type Query } from "@/lib/sp";

export default async function Comparator({ q, title, lead }: { q: Query; title: React.ReactNode; lead: string }) {
  const loans = await getLoans(q);
  const best = loans[0];

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="kicker">Porównywarka kredytów i pożyczek</p>
            <h1>{title}</h1>
            <p className="lead">{lead}</p>
            <ul className="trust">
              <li>
                <b>Liczymy całkowity koszt,</b> nie tylko ratę. Widzisz, ile naprawdę oddasz.
              </li>
              <li>
                <b>Oferty banków z aktualnych tabel,</b> odświeżane co godzinę.
              </li>
              <li>
                <b>Bez rejestracji i bez podawania danych.</b> Wniosek składasz bezpośrednio w banku.
              </li>
            </ul>
          </div>
          <div className="hero-calc">
            <Filters initial={q} count={loans.length} />
          </div>
        </div>
      </section>

      <section className="results" id="oferty">
        <div className="wrap">
          {best && (
            <div className="best">
              <div>
                <span className="best-k">Najlepsza oferta dla {zl(q.amount)} na {periodLabel(q.period)}</span>
                <strong>
                  {best.bank}: rata <span className="num">{zl(best.installment, 2)}</span>
                </strong>
              </div>
              <div className="best-cost">
                <span>oddasz łącznie</span>
                <strong className="num">{zl(best.total || q.amount + best.cost, 2)}</strong>
              </div>
            </div>
          )}
          <Offers loans={loans} q={q} />
          <p className="fine">
            Wyliczenia pochodzą z tabel banków udostępnianych przez System Partnerski Bankier.pl i mają charakter
            informacyjny. Ostateczne warunki zależą od oceny zdolności kredytowej przez bank.
          </p>
        </div>
      </section>
    </>
  );
}
