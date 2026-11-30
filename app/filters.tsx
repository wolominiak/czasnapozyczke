"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Query } from "@/lib/sp";

const PERIODS = [6, 12, 18, 24, 36, 48, 60, 72, 84, 96, 108, 120];
const QUICK = [2000, 5000, 10000, 20000, 50000, 100000];

// suwak kwoty w krokach: gęściej przy małych kwotach, rzadziej przy dużych
const STEPS: number[] = (() => {
  const s: number[] = [];
  for (let v = 1000; v < 10000; v += 500) s.push(v);
  for (let v = 10000; v < 50000; v += 1000) s.push(v);
  for (let v = 50000; v < 100000; v += 5000) s.push(v);
  for (let v = 100000; v <= 250000; v += 10000) s.push(v);
  return s;
})();
const nearestStep = (v: number) =>
  STEPS.reduce((best, s, i) => (Math.abs(s - v) < Math.abs(STEPS[best] - v) ? i : best), 0);

const fmt = (n: number) => n.toLocaleString("pl-PL");
const pLabel = (m: number) => (m < 12 || m % 12 ? `${m} mies.` : m === 12 ? "1 rok" : `${m / 12} ${m / 12 < 5 ? "lata" : "lat"}`);

export default function Filters({ initial, count }: { initial: Query; count: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState<Query>(initial);
  const [amountText, setAmountText] = useState(fmt(initial.amount));
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setQ(initial);
    setAmountText(fmt(initial.amount));
  }, [initial.amount, initial.period, initial.type, initial.sort, initial.noCommission, initial.onStatement]); // eslint-disable-line

  function push(next: Query, delay = 0) {
    setQ(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const p = new URLSearchParams();
      p.set("kwota", String(next.amount));
      p.set("okres", String(next.period));
      if (next.type && next.type !== "wszystkie") p.set("typ", next.type);
      if (next.sort && next.sort !== "koszt") p.set("sort", next.sort);
      if (next.noCommission) p.set("bezprowizji", "1");
      if (next.onStatement) p.set("oswiadczenie", "1");
      // podstrony SEO są statyczne - każda zmiana przenosi do kalkulatora na stronie głównej
      const url = `/?${p.toString()}#oferty`;
      start(() => (pathname === "/" ? router.replace(url, { scroll: false }) : router.push(url)));
    }, delay);
  }

  function commitAmountText() {
    const n = parseInt(amountText.replace(/\D/g, ""), 10);
    const v = Number.isFinite(n) ? Math.min(250000, Math.max(1000, Math.round(n / 100) * 100)) : q.amount;
    setAmountText(fmt(v));
    if (v !== q.amount) push({ ...q, amount: v });
  }

  const stepIdx = nearestStep(q.amount);
  const fill = (stepIdx / (STEPS.length - 1)) * 100;

  return (
    <form className={`calc ${pending ? "is-pending" : ""}`} onSubmit={(e) => { e.preventDefault(); commitAmountText(); }}>
      <div className="calc-field">
        <div className="calc-label">
          <label htmlFor="kwota">Ile potrzebujesz?</label>
          <span className="calc-input">
            <input
              id="kwota"
              inputMode="numeric"
              value={amountText}
              onChange={(e) => setAmountText(e.target.value)}
              onBlur={commitAmountText}
              aria-label="Kwota w złotych"
            />
            <span>zł</span>
          </span>
        </div>
        <input
          type="range"
          className="range"
          min={0}
          max={STEPS.length - 1}
          value={stepIdx}
          style={{ ["--fill" as string]: `${fill}%` }}
          onChange={(e) => {
            const v = STEPS[parseInt(e.target.value, 10)];
            setAmountText(fmt(v));
            push({ ...q, amount: v }, 350);
          }}
          aria-label="Suwak kwoty"
        />
        <div className="quick">
          {QUICK.map((v) => (
            <button
              type="button"
              key={v}
              className={q.amount === v ? "on" : ""}
              onClick={() => { setAmountText(fmt(v)); push({ ...q, amount: v }); }}
            >
              {v >= 1000 ? `${v / 1000} tys.` : v}
            </button>
          ))}
        </div>
      </div>

      <div className="calc-field">
        <div className="calc-label">
          <label htmlFor="okres">Na jak długo?</label>
          <strong className="calc-value">{pLabel(q.period)}</strong>
        </div>
        <div className="periods" role="radiogroup" aria-label="Okres spłaty">
          {PERIODS.map((m) => (
            <button
              type="button"
              role="radio"
              aria-checked={q.period === m}
              key={m}
              className={q.period === m ? "on" : ""}
              onClick={() => push({ ...q, period: m })}
            >
              {m < 12 || m % 12 ? m : m / 12}
              <small>{m < 12 || m % 12 ? "mies." : m === 12 ? "rok" : m / 12 < 5 ? "lata" : "lat"}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="calc-row">
        <div className="seg" role="radiogroup" aria-label="Rodzaj kredytu">
          {([
            ["wszystkie", "Wszystkie"],
            ["gotowkowy", "Gotówkowe"],
            ["konsolidacyjny", "Konsolidacyjne"],
          ] as const).map(([v, l]) => (
            <button
              type="button"
              role="radio"
              aria-checked={q.type === v}
              key={v}
              className={q.type === v ? "on" : ""}
              onClick={() => push({ ...q, type: v })}
            >
              {l}
            </button>
          ))}
        </div>
        <label className="check">
          <input type="checkbox" checked={!!q.noCommission} onChange={(e) => push({ ...q, noCommission: e.target.checked })} />
          Bez prowizji
        </label>
        <label className="check">
          <input type="checkbox" checked={!!q.onStatement} onChange={(e) => push({ ...q, onStatement: e.target.checked })} />
          Na oświadczenie
        </label>
        <label className="sort">
          Sortuj:
          <select value={q.sort} onChange={(e) => push({ ...q, sort: e.target.value as Query["sort"] })}>
            <option value="koszt">najniższy koszt</option>
            <option value="rata">najniższa rata</option>
            <option value="rrso">najniższe RRSO</option>
          </select>
        </label>
      </div>

      <div className="calc-foot" aria-live="polite">
        {pending ? "Liczę oferty..." : `${count} ${count === 1 ? "oferta" : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? "oferty" : "ofert"} dla ${fmt(q.amount)} zł na ${pLabel(q.period)}`}
        <a href="#oferty" className="calc-go">Pokaż oferty</a>
      </div>
    </form>
  );
}
