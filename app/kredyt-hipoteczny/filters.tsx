"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { MQuery } from "@/lib/mortgage";
import { mSearch } from "@/lib/mortgage-query";

const YEARS = [10, 15, 20, 25, 30, 35];
const OWN = [10, 15, 20, 30, 40, 50];
const QUICK = [250000, 400000, 500000, 700000, 1000000];

const STEPS: number[] = (() => {
  const s: number[] = [];
  for (let v = 50000; v < 1000000; v += 10000) s.push(v);
  for (let v = 1000000; v <= 3000000; v += 50000) s.push(v);
  return s;
})();
const nearestStep = (v: number) =>
  STEPS.reduce((best, s, i) => (Math.abs(s - v) < Math.abs(STEPS[best] - v) ? i : best), 0);

const fmt = (n: number) => n.toLocaleString("pl-PL");
const yl = (y: number) => `${y} ${y % 10 >= 2 && y % 10 <= 4 && (y < 12 || y > 14) ? "lata" : "lat"}`;

export default function MortgageFilters({ initial, count }: { initial: MQuery; count: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState<MQuery>(initial);
  const [amountText, setAmountText] = useState(fmt(initial.amount));
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setQ(initial);
    setAmountText(fmt(initial.amount));
  }, [initial.amount, initial.years, initial.own, initial.sort, initial.fixed, initial.noCross]); // eslint-disable-line

  function push(next: MQuery, delay = 0) {
    setQ(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const url = `/kredyt-hipoteczny?${mSearch(next)}#oferty`;
      start(() => (pathname === "/kredyt-hipoteczny" ? router.replace(url, { scroll: false }) : router.push(url)));
    }, delay);
  }

  function commitAmountText() {
    const n = parseInt(amountText.replace(/\D/g, ""), 10);
    const v = Number.isFinite(n) ? Math.min(3000000, Math.max(50000, Math.round(n / 1000) * 1000)) : q.amount;
    setAmountText(fmt(v));
    if (v !== q.amount) push({ ...q, amount: v });
  }

  const idx = nearestStep(q.amount);
  const fill = (idx / (STEPS.length - 1)) * 100;
  const value = Math.round(q.amount / (1 - q.own / 100) / 1000) * 1000;

  return (
    <form className={`calc ${pending ? "is-pending" : ""}`} onSubmit={(e) => { e.preventDefault(); commitAmountText(); }}>
      <div className="calc-field">
        <div className="calc-label">
          <label htmlFor="kwota">Kwota kredytu</label>
          <span className="calc-input">
            <input id="kwota" inputMode="numeric" value={amountText} onChange={(e) => setAmountText(e.target.value)} onBlur={commitAmountText} aria-label="Kwota kredytu w złotych" />
            <span>zł</span>
          </span>
        </div>
        <input
          type="range"
          className="range"
          min={0}
          max={STEPS.length - 1}
          value={idx}
          style={{ ["--fill" as string]: `${fill}%` }}
          onChange={(e) => {
            const v = STEPS[parseInt(e.target.value, 10)];
            setAmountText(fmt(v));
            push({ ...q, amount: v }, 350);
          }}
          aria-label="Suwak kwoty kredytu"
        />
        <div className="quick">
          {QUICK.map((v) => (
            <button type="button" key={v} className={q.amount === v ? "on" : ""} onClick={() => { setAmountText(fmt(v)); push({ ...q, amount: v }); }}>
              {v >= 1000000 ? `${v / 1000000} mln` : `${v / 1000} tys.`}
            </button>
          ))}
        </div>
      </div>

      <div className="calc-field">
        <div className="calc-label">
          <label>Wkład własny</label>
          <strong className="calc-value">{q.own}%</strong>
        </div>
        <div className="periods six" role="radiogroup" aria-label="Wkład własny">
          {OWN.map((o) => (
            <button type="button" role="radio" aria-checked={q.own === o} key={o} className={q.own === o ? "on" : ""} onClick={() => push({ ...q, own: o })}>
              {o}<small>%</small>
            </button>
          ))}
        </div>
        <p className="calc-hint">
          Wartość nieruchomości ok. <b>{fmt(value)} zł</b>, wkład własny <b>{fmt(value - q.amount)} zł</b>
        </p>
      </div>

      <div className="calc-field">
        <div className="calc-label">
          <label>Okres spłaty</label>
          <strong className="calc-value">{yl(q.years)}</strong>
        </div>
        <div className="periods six" role="radiogroup" aria-label="Okres spłaty">
          {YEARS.map((y) => (
            <button type="button" role="radio" aria-checked={q.years === y} key={y} className={q.years === y ? "on" : ""} onClick={() => push({ ...q, years: y })}>
              {y}<small>lat</small>
            </button>
          ))}
        </div>
      </div>

      <div className="calc-row">
        <label className="check">
          <input type="checkbox" checked={!!q.fixed} onChange={(e) => push({ ...q, fixed: e.target.checked })} />
          Stała stopa
        </label>
        <label className="check">
          <input type="checkbox" checked={!!q.noCross} onChange={(e) => push({ ...q, noCross: e.target.checked })} />
          Bez dodatkowych produktów
        </label>
        <label className="sort">
          Sortuj:
          <select value={q.sort} onChange={(e) => push({ ...q, sort: e.target.value as MQuery["sort"] })}>
            <option value="rata">najniższa rata</option>
            <option value="koszt">najniższy koszt</option>
            <option value="rrso">najniższe RRSO</option>
            <option value="marza">najniższa marża</option>
          </select>
        </label>
      </div>

      <div className="calc-foot" aria-live="polite">
        {pending ? "Liczę oferty..." : `${count} ${count === 1 ? "oferta" : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? "oferty" : "ofert"} dla ${fmt(q.amount)} zł na ${yl(q.years)}`}
        <a href="#oferty" className="calc-go">Pokaż oferty</a>
      </div>
    </form>
  );
}
