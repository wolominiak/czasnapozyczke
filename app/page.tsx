import type { Metadata } from "next";
import Comparator from "./comparator";
import Guide, { FAQ } from "./guide";
import { monthYear } from "@/lib/sp";
import { parseQuery, type SP } from "@/lib/query";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: `Porównywarka pożyczek i kredytów gotówkowych - ${monthYear()} | CzasNaPozyczke.pl` },
    description:
      "Wpisz kwotę i okres, a pokażemy oferty banków od najtańszej. Rata, RRSO i całkowity koszt kredytu gotówkowego lub konsolidacyjnego w jednym miejscu.",
    alternates: { canonical: "/" },
  };
}

export default async function Home({ searchParams }: { searchParams: Promise<SP> }) {
  const q = parseQuery(await searchParams);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
  };
  return (
    <main>
      <Comparator
        q={q}
        title={
          <>
            Pożyczka bez przepłacania. <span>Porównaj, zanim podpiszesz.</span>
          </>
        }
        lead="Podaj kwotę i okres spłaty. Policzymy ratę i całkowity koszt w bankach i ułożymy oferty od najtańszej."
      />
      <Guide />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    </main>
  );
}
