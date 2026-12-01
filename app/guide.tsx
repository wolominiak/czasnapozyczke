import Link from "next/link";
import { presetSlug } from "@/lib/sp";

const POPULAR: [number, number, string][] = [
  [2000, 12, "Pożyczka 2 000 zł na rok"],
  [3000, 24, "Pożyczka 3 000 zł na 2 lata"],
  [5000, 24, "Pożyczka 5 000 zł na 2 lata"],
  [5000, 36, "Pożyczka 5 000 zł na 3 lata"],
  [10000, 24, "Kredyt 10 000 zł na 2 lata"],
  [10000, 48, "Kredyt 10 000 zł na 4 lata"],
  [15000, 36, "Kredyt 15 000 zł na 3 lata"],
  [20000, 48, "Kredyt 20 000 zł na 4 lata"],
  [30000, 60, "Kredyt 30 000 zł na 5 lat"],
  [50000, 84, "Kredyt 50 000 zł na 7 lat"],
  [100000, 120, "Kredyt 100 000 zł na 10 lat"],
  [150000, 120, "Kredyt 150 000 zł na 10 lat"],
];

export const FAQ: [string, string][] = [
  [
    "Co to jest RRSO i dlaczego jest ważniejsze niż oprocentowanie?",
    "RRSO (rzeczywista roczna stopa oprocentowania) obejmuje odsetki, prowizję, ubezpieczenie i inne obowiązkowe opłaty. Dwa kredyty z tym samym oprocentowaniem mogą mieć zupełnie inne RRSO, jeśli jeden ma wysoką prowizję. Do porównania ofert najlepiej patrzeć na RRSO i całkowity koszt.",
  ],
  [
    "Czym różni się całkowity koszt od raty?",
    "Rata mówi, ile płacisz co miesiąc. Całkowity koszt to suma wszystkiego, co oddasz ponad pożyczoną kwotę. Dłuższy okres obniża ratę, ale zwykle podnosi całkowity koszt. Dlatego domyślnie sortujemy oferty po całkowitym koszcie.",
  ],
  [
    "Czy porównywarka sprawdza moją historię w BIK?",
    "Nie. Nie zbieramy żadnych danych osobowych. Pokazujemy wyliczenia z tabel banków. Zdolność kredytową i historię w BIK sprawdza bank dopiero po złożeniu wniosku na jego stronie.",
  ],
  [
    "Co oznacza kredyt na oświadczenie?",
    "Bank nie wymaga zaświadczenia o dochodach od pracodawcy - wystarczy oświadczenie we wniosku, czasem połączone z weryfikacją wpływów na konto. Zwykle dotyczy niższych kwot.",
  ],
  [
    "Kiedy opłaca się kredyt konsolidacyjny?",
    "Gdy spłacasz kilka kredytów, kart lub pożyczek naraz. Konsolidacja łączy je w jedną ratę, często niższą, ale rozłożoną na dłużej. Porównaj całkowity koszt nowego kredytu z kosztem, który zostałby do spłaty w obecnych zobowiązaniach.",
  ],
  [
    "A chwilówki?",
    "Chwilówki porównasz w osobnej zakładce Chwilówki. Są szybkie, a pierwsza pożyczka bywa za darmo, ale kolejne zwykle kosztują znacznie więcej niż kredyt gotówkowy w banku. Jeśli masz stały dochód i dobrą historię, sprawdź najpierw oferty bankowe.",
  ],
  [
    "Ile kosztuje korzystanie z porównywarki?",
    "Nic. Część linków to linki partnerskie - jeśli złożysz wniosek, bank lub pośrednik może nam zapłacić prowizję. Nie zmienia to warunków Twojego kredytu ani kolejności ofert, która wynika z wyliczeń.",
  ],
];

export default function Guide() {
  return (
    <>
      <section className="how" id="jak-wybrac">
        <div className="wrap">
          <h2>Jak wybrać dobrą pożyczkę w 3 krokach</h2>
          <ol className="steps">
            <li>
              <span className="num">1</span>
              <h3>Ustal kwotę i okres</h3>
              <p>Pożycz tyle, ile potrzebujesz. Krótszy okres to wyższa rata, ale niższy koszt całkowity.</p>
            </li>
            <li>
              <span className="num">2</span>
              <h3>Patrz na koszt, nie tylko ratę</h3>
              <p>Porównuj RRSO i całkowitą kwotę do zapłaty. Sprawdź, czy kredyt nie wymaga ubezpieczenia lub konta.</p>
            </li>
            <li>
              <span className="num">3</span>
              <h3>Złóż wniosek w banku</h3>
              <p>Wniosek wypełniasz na stronie banku. Decyzja często przychodzi w kilka minut, pieniądze nawet tego samego dnia.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="popular">
        <div className="wrap">
          <h2>Popularne wyszukiwania</h2>
          <ul className="chips">
            {POPULAR.map(([a, p, label]) => (
              <li key={`${a}-${p}`}>
                <Link href={`/pozyczka/${presetSlug(a, p)}`}>{label}</Link>
              </li>
            ))}
            <li>
              <Link href="/kredyt-hipoteczny">Kredyt hipoteczny - porównanie</Link>
            </li>
            <li>
              <Link href="/chwilowki">Chwilówki - pierwsza za 0 zł</Link>
            </li>
            <li>
              <Link href="/pozyczki-ratalne">Pożyczki ratalne online</Link>
            </li>
          </ul>
        </div>
      </section>

      <section className="faq" id="pytania">
        <div className="wrap faq-grid">
          <h2>Najczęstsze pytania</h2>
          <div>
            {FAQ.map(([q, a]) => (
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
