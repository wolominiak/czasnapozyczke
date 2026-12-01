"use client";

import { useMemo, useState } from "react";
import BankLogo from "../bank-logo";
import type { Payday } from "@/lib/comperia";

const PERIODS: [number, string][] = [
  [0, "Dowolny"],
  [30, "30 dni"],
  [60, "60 dni"],
  [90, "3 mies."],
  [180, "6 mies."],
  [365, "12 mies."],
];
const QUICK = [500, 1000, 2000, 3000, 5000];
const fmt = (n: number) => n.toLocaleString("pl-PL");

export default function PaydayList({ offers }: { offers: Payday[] }) {
  const maxAll = Math.max(5000, ...offers.map((o) => o.amountMax));
  const [amount, setAmount] = useState(1000);
  const [text, setText] = useState(fmt(1000));
  const [days, setDays] = useState(0);
  const [free, setFree] = useState(false);
  const [noBik, setNoBik] = useState(false);

  const list = useMemo(
    () =>
      offers.filter(
        (o) =>
          (!o.amountMin || amount >= o.amountMin) &&
          (!o.amountMax || amount <= o.amountMax) &&
          (!days || !o.periodMaxDays || o.periodMaxDays >= days) &&
          (!free || o.firstFree) &&
          (!noBik || !o.checksBik),
      ),
    [offers, amount, days, free, noBik],
  );

  function commit() {
    const v = parseInt(text.replace(/\D/g, ""), 10);
    const c = Number.isFinite(v) ? Math.min(maxAll, Math.max(100, v)) : amount;
    setAmount(c);
    setText(fmt(c));
  }

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="kicker">Chwilówki i szybkie pożyczki</p>
            <h1>
              Chwilówki online <span>porównane w jednym miejscu.</span>
            </h1>
            <p className="lead">
              Wybierz kwotę i okres. Pokażemy firmy pożyczkowe, które udzielą takiej pożyczki, i te, w których pierwsza
              pożyczka jest za darmo.
            </p>
            <ul className="trust">
              <li>
                <b>Pierwsza pożyczka za 0 zł</b> - zaznaczamy oferty bez kosztów dla nowych klientów.
              </li>
              <li>
                <b>Widzisz, kto sprawdza BIK</b> i kto nie wymaga zaświadczeń o dochodach.
              </li>
              <li>
                <b>Bez rejestracji.</b> Wniosek składasz bezpośrednio u pożyczkodawcy.
              </li>
            </ul>
          </div>
          <div className="hero-calc">
            <form className="calc" onSubmit={(e) => { e.preventDefault(); commit(); }}>
              <div className="calc-field">
                <div className="calc-label">
                  <label htmlFor="kwota">Ile potrzebujesz?</label>
                  <span className="calc-input">
                    <input id="kwota" inputMode="numeric" value={text} onChange={(e) => setText(e.target.value)} onBlur={commit} />
                    <span>zł</span>
                  </span>
                </div>
                <input
                  type="range"
                  className="range"
                  min={100}
                  max={maxAll}
                  step={100}
                  value={amount}
                  style={{ ["--fill" as string]: `${((amount - 100) / (maxAll - 100)) * 100}%` }}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    setAmount(v);
                    setText(fmt(v));
                  }}
                  aria-label="Suwak kwoty"
                />
                <div className="quick">
                  {QUICK.map((v) => (
                    <button type="button" key={v} className={amount === v ? "on" : ""} onClick={() => { setAmount(v); setText(fmt(v)); }}>
                      {fmt(v)} zł
                    </button>
                  ))}
                </div>
              </div>
              <div className="calc-field">
                <div className="calc-label">
                  <label>Na jak długo?</label>
                </div>
                <div className="periods six" role="radiogroup" aria-label="Okres spłaty">
                  {PERIODS.map(([d, l]) => (
                    <button type="button" role="radio" aria-checked={days === d} key={d} className={days === d ? "on" : ""} onClick={() => setDays(d)}>
                      <small style={{ fontSize: 13, opacity: 1, fontWeight: 700 }}>{l}</small>
                    </button>
                  ))}
                </div>
              </div>
              <div className="calc-row">
                <label className="check">
                  <input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} />
                  Pierwsza za darmo
                </label>
                <label className="check">
                  <input type="checkbox" checked={noBik} onChange={(e) => setNoBik(e.target.checked)} />
                  Bez sprawdzania BIK
                </label>
              </div>
              <div className="calc-foot" aria-live="polite">
                {list.length} {list.length === 1 ? "oferta" : list.length % 10 >= 2 && list.length % 10 <= 4 && (list.length % 100 < 12 || list.length % 100 > 14) ? "oferty" : "ofert"} dla {fmt(amount)} zł
                <a href="#oferty" className="calc-go">Pokaż oferty</a>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="results" id="oferty">
        <div className="wrap">
          <div className="warn">
            <strong>Zanim weźmiesz chwilówkę:</strong> pożyczkę oddajesz zwykle w całości po 30 dniach, a kolejne pożyczki
            bywają drogie. Jeśli masz stały dochód, sprawdź też <a href={`/?kwota=${Math.max(1000, amount)}&okres=12`}>kredyt gotówkowy w banku</a>,
            który rozłożysz na raty. Porównanie kosztów znajdziesz w artykule{" "}
            <a href="/blog/chwilowka-czy-kredyt-w-banku">chwilówka czy kredyt w banku</a>.
          </div>

          {list.length === 0 ? (
            <div className="empty">
              <strong>Brak ofert dla tych ustawień.</strong>
              <p>Zmień kwotę albo okres lub wyłącz filtry. Przy pierwszej pożyczce firmy często mają niższy limit kwoty.</p>
            </div>
          ) : (
            <ol className="offers">
              {list.map((o, i) => (
                <li key={o.id} className={`offer ${i === 0 ? "first" : ""}`}>
                  <div className="offer-head">
                    <span className="rank num">{String(i + 1).padStart(2, "0")}</span>
                    <BankLogo src={o.logo} bank={o.lender} className="offer-logo" />
                    <div className="offer-name">
                      <strong>{o.name}</strong>
                      {!o.name.toLowerCase().includes(o.lender.toLowerCase()) && <span>{o.lender}</span>}
                      {o.firstFree && (
                        <span className="tags">
                          <em>Pierwsza za 0 zł</em>
                        </span>
                      )}
                    </div>
                  </div>
                  <dl className="offer-nums">
                    <div className="big">
                      <dt>Kwota</dt>
                      <dd>
                        {o.amountMin ? `${fmt(o.amountMin)} - ` : "do "}
                        {fmt(o.amountMax)} zł
                      </dd>
                    </div>
                    <div>
                      <dt>Okres</dt>
                      <dd>{o.periodLabel || "-"}</dd>
                    </div>
                    <div>
                      <dt>Spłata</dt>
                      <dd>{o.repayment ? o.repayment.charAt(0).toUpperCase() + o.repayment.slice(1) : "-"}</dd>
                    </div>
                    <div>
                      <dt>BIK</dt>
                      <dd>{o.checksBik ? "sprawdza" : "nie sprawdza"}</dd>
                    </div>
                  </dl>
                  <div className="offer-cta">
                    <a className="btn" href={o.link} target="_blank" rel="nofollow sponsored noopener">
                      Weź pożyczkę
                    </a>
                  </div>
                  <ul className="offer-flags">
                    <li className={o.firstFree ? "yes" : "no"}>pierwsza za darmo</li>
                    <li className={o.noIncomeProof ? "yes" : "no"}>bez zaświadczeń</li>
                    <li className={!o.checksBik ? "yes" : "no"}>bez sprawdzania BIK</li>
                    <li className={o.online ? "yes" : "no"}>przez internet</li>
                  </ul>
                  {o.info.length > 0 && (
                    <details className="example">
                      <summary>Szczegóły oferty</summary>
                      <ul>
                        {o.info.map((l, k) => (
                          <li key={k}>{l}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                </li>
              ))}
            </ol>
          )}
          <p className="fine">
            Dane o ofertach pochodzą od partnerów finansowych i są odświeżane automatycznie. Koszt pożyczki, RRSO i
            przykład reprezentatywny znajdziesz na stronie pożyczkodawcy przed złożeniem wniosku. Pożyczkodawca sprawdzi
            Twoją zdolność do spłaty i może odmówić udzielenia pożyczki.
          </p>
        </div>
      </section>
    </>
  );
}
