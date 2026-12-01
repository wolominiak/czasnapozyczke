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
const QUICK_ALL = [500, 1000, 2000, 5000, 10000];
const fmt = (n: number) => n.toLocaleString("pl-PL");

function Card({ o, first, returning }: { o: Payday; first?: boolean; returning?: boolean }) {
  return (
    <li className={`offer ${first ? "first" : ""}`}>
      <div className="offer-head">
            <BankLogo src={o.logo} bank={o.lender} className="offer-logo" />
        <div className="offer-name">
          <strong>{o.lender}</strong>
          {o.name.toLowerCase() !== o.lender.toLowerCase() && <span>{o.name}</span>}
          {(o.firstFree || returning) && (
            <span className="tags">
              {o.firstFree && <em>Pierwsza za 0 zł{o.freeMax ? ` do ${fmt(o.freeMax)} zł` : ""}</em>}
              {returning && <em className="muted">Dla stałych klientów do {fmt(o.amountMaxReturning)} zł</em>}
            </span>
          )}
        </div>
      </div>
      <dl className="offer-nums">
        <div>
          <dt>Kwota</dt>
          <dd>
            {!o.amountMax ? "-" : `${o.amountMin ? `${fmt(o.amountMin)} - ` : "do "}${fmt(o.amountMax)} zł`}
          </dd>
        </div>
        <div>
          <dt>Okres</dt>
          <dd>{o.periodLabel || "-"}</dd>
        </div>
        <div>
          <dt>RRSO</dt>
          <dd>{o.rrso ? `${o.rrso.toLocaleString("pl-PL")}%` : o.rrso === 0 && o.firstFree ? "0% (pierwsza)" : "na stronie firmy"}</dd>
        </div>
        <div>
          <dt>Spłata</dt>
          <dd>{o.repayment ? o.repayment.charAt(0).toUpperCase() + o.repayment.slice(1) : "-"}</dd>
        </div>
      </dl>
      <div className="offer-cta">
        <a className="btn" href={`/go/chwilowka/${o.slug}`} target="_blank" rel="nofollow sponsored noopener">
          Weź pożyczkę
        </a>
      </div>
      <ul className="offer-flags">
        <li className={o.firstFree ? "yes" : "no"}>pierwsza za darmo</li>
        {o.noIncomeProof !== undefined && <li className={o.noIncomeProof ? "yes" : "no"}>bez zaświadczeń</li>}
        {o.checksBik !== undefined && <li className={!o.checksBik ? "yes" : "no"}>bez sprawdzania BIK</li>}
        <li className={o.online ? "yes" : "no"}>przez internet</li>
      </ul>
      {(o.info.length > 0 || o.example) && (
        <details className="example">
          <summary>{o.example ? "Szczegóły i przykład reprezentatywny" : "Szczegóły oferty"}</summary>
          {o.info.length > 0 && (
            <ul>
              {o.info.map((l, k) => (
                <li key={k}>{l}</li>
              ))}
            </ul>
          )}
          {o.example && <p>{o.example}</p>}
        </details>
      )}
    </li>
  );
}

export default function PaydayList({ offers }: { offers: Payday[] }) {
  const top = Math.max(0, ...offers.map((o) => Math.max(o.amountMax, o.amountMaxReturning)));
  const maxAll = top >= 1000 ? Math.ceil(top / 500) * 500 : 5000;
  const [amount, setAmount] = useState(1000);
  const [text, setText] = useState(fmt(1000));
  const [days, setDays] = useState(0);
  const [free, setFree] = useState(false);
  const [noBik, setNoBik] = useState(false);

  const QUICK = QUICK_ALL.filter((v) => v <= maxAll);
  const [list, returning] = useMemo(() => {
    const base = offers.filter(
      (o) =>
        (!o.amountMin || amount >= o.amountMin) &&
        (!days || !o.periodMaxDays || o.periodMaxDays >= days) &&
        (!noBik || o.checksBik === false),
    );
    return [
      base.filter((o) => (!o.amountMax || amount <= o.amountMax) && (!free || (o.firstFree && (!o.freeMax || amount <= o.freeMax)))),
      base.filter((o) => o.amountMax && amount > o.amountMax && amount <= o.amountMaxReturning),
    ];
  }, [offers, amount, days, free, noBik]);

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
                <b>RRSO i przykład reprezentatywny</b> przy każdej ofercie, w której pożyczkodawca je podaje.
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
                {returning.length > 0 ? ` (+${returning.length} dla stałych klientów)` : ""}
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
              <strong>
                {returning.length ? `Nikt nie pożyczy ${fmt(amount)} zł nowemu klientowi.` : "Brak ofert dla tych ustawień."}
              </strong>
              <p>
                Przy pierwszej pożyczce firmy często mają niższy limit. Na wyższą kwotę
                sprawdź <a href={`/?kwota=${Math.max(1000, amount)}&okres=12`}>kredyt gotówkowy w banku</a> - rozłożysz go na
                raty i zwykle zapłacisz mniej.
              </p>
            </div>
          ) : (
            <ol className="offers">
              {list.map((o, i) => (
                <Card key={o.id} o={o} first={i === 0} />
              ))}
            </ol>
          )}
          {returning.length > 0 && (
            <div className="returning">
              <h2>Dla stałych klientów</h2>
              <p>
                Te firmy pożyczą {fmt(amount)} zł dopiero przy kolejnej pożyczce, po terminowej spłacie pierwszej. Nowy
                klient dostanie u nich mniej.
              </p>
              <ol className="offers">
                {returning.map((o) => (
                  <Card key={o.id} o={o} returning />
                ))}
              </ol>
            </div>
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
