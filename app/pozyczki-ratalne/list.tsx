"use client";

import { useMemo, useState } from "react";
import BankLogo from "../bank-logo";
import type { Installment } from "@/lib/sp-xml";

const MONTHS = [6, 12, 24, 36, 48, 60, 84, 120];
const QUICK = [2000, 5000, 10000, 20000, 50000];
const fmt = (n: number) => n.toLocaleString("pl-PL");
const fits = (i: Installment, a: number, m: number) =>
  (!i.amountMin || a >= i.amountMin) && (!i.amountMax || a <= i.amountMax) && (!i.monthsMin || m >= i.monthsMin) && (!i.monthsMax || m <= i.monthsMax);

export function InstallmentCard({ o, first }: { o: Installment; first?: boolean }) {
  return (
    <li className={`offer ${first ? "first" : ""}`}>
      <div className="offer-head">
        <BankLogo src={o.logo} bank={o.lender} className="offer-logo" />
        <div className="offer-name">
          <strong>{o.lender}</strong>
          {o.name.toLowerCase() !== o.lender.toLowerCase() && <span>{o.name}</span>}
        </div>
      </div>
      <dl className="offer-nums">
        <div className="big">
          <dt>RRSO</dt>
          <dd>{o.rrso ? `${o.rrso.toLocaleString("pl-PL")}%` : "-"}</dd>
        </div>
        <div>
          <dt>Kwota</dt>
          <dd>
            {!o.amountMax ? "-" : `${o.amountMin ? `${fmt(o.amountMin)} - ` : "do "}${fmt(o.amountMax)} zł`}
          </dd>
        </div>
        <div>
          <dt>Okres</dt>
          <dd>{o.monthsMax ? `${o.monthsMin} - ${o.monthsMax} mies.` : "-"}</dd>
        </div>
        <div>
          <dt>Spłata</dt>
          <dd>w ratach</dd>
        </div>
      </dl>
      <div className="offer-cta">
        <a className="btn" href={`/go/raty/${o.slug}`} target="_blank" rel="nofollow sponsored noopener">
          Złóż wniosek
        </a>
      </div>
      {(o.info.length > 0 || o.example) && (
        <details className="example">
          <summary>Szczegóły i przykład reprezentatywny</summary>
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

export default function InstallmentList({ offers }: { offers: Installment[] }) {
  const [amount, setAmount] = useState(10000);
  const [text, setText] = useState(fmt(10000));
  const [months, setMonths] = useState(24);
  const list = useMemo(() => offers.filter((o) => fits(o, amount, months)), [offers, amount, months]);
  const maxAll = Math.max(50000, ...offers.map((o) => o.amountMax));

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
            <p className="kicker">Pożyczki ratalne online</p>
            <h1>
              Pożyczka na raty <span>bez wizyty w banku.</span>
            </h1>
            <p className="lead">
              Pożyczki pozabankowe spłacane w miesięcznych ratach. Często z prostszą procedurą niż w banku, ale zwykle z
              wyższym RRSO, dlatego warto porównać je z kredytem gotówkowym.
            </p>
            <ul className="trust">
              <li>
                <b>RRSO i przykład reprezentatywny</b> przy każdej ofercie.
              </li>
              <li>
                <b>Od najniższego RRSO,</b> żebyś od razu widział najtańsze propozycje.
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
                  <label>Na ile miesięcy?</label>
                  <strong className="calc-value">{months} mies.</strong>
                </div>
                <div className="periods" role="radiogroup" aria-label="Okres spłaty">
                  {MONTHS.map((m) => (
                    <button type="button" role="radio" aria-checked={months === m} key={m} className={months === m ? "on" : ""} onClick={() => setMonths(m)}>
                      {m}
                      <small>mies.</small>
                    </button>
                  ))}
                </div>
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
            <strong>Porównaj z bankiem:</strong> kredyt gotówkowy na tę samą kwotę często ma kilka razy niższe RRSO.{" "}
            <a href={`/?kwota=${Math.max(1000, amount)}&okres=${months}`}>Sprawdź oferty banków na {fmt(amount)} zł</a>.
          </div>
          {list.length === 0 ? (
            <div className="empty">
              <strong>Brak ofert dla tych ustawień.</strong>
              <p>Zmień kwotę albo liczbę rat.</p>
            </div>
          ) : (
            <ol className="offers">
              {list.map((o, i) => (
                <InstallmentCard key={o.id} o={o} first={i === 0} />
              ))}
            </ol>
          )}
          <p className="fine">
            Dane o ofertach pochodzą od partnerów finansowych. Ostateczne warunki pożyczki zależą od oceny zdolności
            kredytowej przez pożyczkodawcę.
          </p>
        </div>
      </section>
    </>
  );
}
