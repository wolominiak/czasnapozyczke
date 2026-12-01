import type { Metadata } from "next";
import Link from "next/link";
import PaydayList from "./list";
import { getPaydayLoans } from "@/lib/comperia";
import { monthYear } from "@/lib/sp";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Chwilówki online - porównanie, pierwsza pożyczka za 0 zł (${monthYear()})`,
    description:
      "Porównaj chwilówki i szybkie pożyczki online: kwoty, okres spłaty, pierwsza pożyczka za darmo, bez zaświadczeń i bez BIK. Bez rejestracji.",
    alternates: { canonical: "/chwilowki" },
  };
}

const FAQ: [string, string][] = [
  [
    "Czy pierwsza chwilówka naprawdę jest za darmo?",
    "Tak, wiele firm pożyczkowych daje nowym klientom pierwszą pożyczkę bez odsetek i prowizji, jeśli oddasz ją w terminie. Zwykle dotyczy to niższej kwoty i krótkiego okresu, najczęściej 30 dni. Spóźnienie albo przedłużenie spłaty kosztuje, więc pożyczaj tylko wtedy, gdy masz pewność, że oddasz całość na czas.",
  ],
  [
    "Czy chwilówki bez BIK są bezpieczne?",
    "Brak sprawdzania BIK nie oznacza braku weryfikacji. Każdy legalny pożyczkodawca musi ocenić, czy jesteś w stanie spłacić pożyczkę, i korzysta z innych baz, na przykład BIG. Sprawdź, czy firma jest wpisana do rejestru instytucji pożyczkowych prowadzonego przez KNF.",
  ],
  [
    "Ile maksymalnie może kosztować chwilówka?",
    "Prawo ogranicza koszty. Opłaty i prowizje mogą wynieść najwyżej 10% kwoty plus 10% w skali roku (łącznie nie więcej niż 45% kwoty), a odsetki nie mogą przekroczyć odsetek maksymalnych. Mimo to chwilówka zwykle kosztuje więcej niż kredyt w banku.",
  ],
  [
    "Chwilówka czy kredyt gotówkowy?",
    "Jeśli potrzebujesz pieniędzy na kilka dni i dostajesz pierwszą pożyczkę za 0 zł, chwilówka może być najtańsza. Jeśli chcesz spłacać w ratach albo dłużej niż miesiąc, zwykle lepszy jest kredyt gotówkowy w banku.",
  ],
];

export default async function PaydayPage() {
  // linków partnerskich nie wysyłamy do przeglądarki - przycisk idzie przez /go/chwilowka/...
  const offers = (await getPaydayLoans()).map((o) => ({ ...o, link: "" }));
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
  };
  return (
    <main>
      <PaydayList offers={offers} />
      <section className="faq" id="pytania">
        <div className="wrap faq-grid">
          <h2>Chwilówki - pytania</h2>
          <div>
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
            <p className="fine">
              Więcej o kosztach przeczytasz w artykule <Link href="/blog/chwilowka-czy-kredyt-w-banku">chwilówka czy kredyt w banku</Link>.
            </p>
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    </main>
  );
}
