import type { Metadata } from "next";
import MortgageComparator from "./comparator";
import MortgageGuide, { M_FAQ } from "./guide";
import { monthYear } from "@/lib/sp";
import { parseMQuery } from "@/lib/mortgage-query";
import type { SP } from "@/lib/query";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Kredyt hipoteczny - porównanie ofert banków (${monthYear()})`,
    description:
      "Porównaj kredyty hipoteczne: rata, RRSO, marża i prowizja dla Twojej kwoty, okresu i wkładu własnego. Stała i zmienna stopa, wymagane produkty dodatkowe.",
    alternates: { canonical: "/kredyt-hipoteczny" },
  };
}

export default async function MortgagePage({ searchParams }: { searchParams: Promise<SP> }) {
  const q = parseMQuery(await searchParams);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: M_FAQ.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
  };
  return (
    <main>
      <MortgageComparator
        q={q}
        title={
          <>
            Kredyt hipoteczny <span>z najniższą ratą.</span>
          </>
        }
        lead="Podaj kwotę, wkład własny i okres. Pokażemy ratę, marżę i RRSO w bankach oraz to, co trzeba u nich dokupić."
      />
      <MortgageGuide />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    </main>
  );
}
