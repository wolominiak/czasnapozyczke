import Link from "next/link";
import { mPresetSlug } from "@/lib/mortgage";

const POPULAR: [number, number][] = [
  [200000, 25], [300000, 25], [300000, 30], [400000, 30], [450000, 30], [500000, 30],
  [500000, 35], [600000, 30], [700000, 30], [800000, 35], [1000000, 30], [1000000, 35],
];

export const M_FAQ: [string, string][] = [
  [
    "Ile wkładu własnego potrzebuję?",
    "Standardowo banki wymagają 20% wartości nieruchomości. Część banków przyjmie 10%, ale wtedy zwykle podnosi marżę albo wymaga ubezpieczenia niskiego wkładu do czasu spłaty części kredytu.",
  ],
  [
    "Stała czy zmienna stopa?",
    "Stała stopa daje przewidywalną ratę przez kilka lat (najczęściej 5 lub 7), potem bank proponuje nowe warunki. Zmienna rata zależy od stawki referencyjnej i może rosnąć lub spadać. Porównaj RRSO obu wariantów i zastanów się, jaki wzrost raty jesteś w stanie udźwignąć.",
  ],
  [
    "Co to jest marża i dlaczego jest ważna?",
    "Przy zmiennym oprocentowaniu Twoja stopa to stawka referencyjna plus marża banku. Stawka zmienia się dla wszystkich tak samo, a marża zostaje z Tobą na lata, więc nawet 0,2 punktu procentowego różnicy to przy 30 latach spłaty wiele tysięcy złotych.",
  ],
  [
    "Czy muszę brać konto i kartę w banku?",
    "Nie zawsze, ale często dostaniesz lepszą marżę, jeśli przeniesiesz wynagrodzenie i będziesz płacić kartą. W wynikach widać, czego bank wymaga, a filtr \"Bez dodatkowych produktów\" pokaże tylko oferty bez takich warunków.",
  ],
  [
    "Raty równe czy malejące?",
    "Raty malejące są na początku wyższe, ale łącznie zapłacisz mniej odsetek. Równe są niższe na starcie, co ułatwia uzyskanie zdolności kredytowej. W zestawieniu pokazujemy pierwszą ratę równą.",
  ],
];

export default function MortgageGuide() {
  return (
    <>
      <section className="popular">
        <div className="wrap">
          <h2>Popularne wyszukiwania</h2>
          <ul className="chips">
            {POPULAR.map(([a, y]) => (
              <li key={`${a}-${y}`}>
                <Link href={`/kredyt-hipoteczny/${mPresetSlug(a, y)}`}>
                  Kredyt {a >= 1000000 ? `${a / 1000000} mln` : `${a / 1000} tys.`} zł na {y} lat
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="faq" id="pytania">
        <div className="wrap faq-grid">
          <h2>Kredyt hipoteczny - pytania</h2>
          <div>
            {M_FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
