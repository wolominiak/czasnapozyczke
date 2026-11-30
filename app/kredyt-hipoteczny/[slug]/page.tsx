import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MortgageComparator from "../comparator";
import MortgageGuide from "../guide";
import { getMortgages, M_DEFAULT, mSeoPresets, mPresetSlug, parseMPreset, yearsLabel } from "@/lib/mortgage";
import { monthYear, zl } from "@/lib/sp";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return mSeoPresets().map((p) => ({ slug: mPresetSlug(p.amount, p.years) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = parseMPreset(slug);
  if (!p) return {};
  const items = await getMortgages({ ...p, own: M_DEFAULT.own });
  const best = items[0];
  const label = `${zl(p.amount)} na ${yearsLabel(p.years)}`;
  return {
    title: `Kredyt hipoteczny ${label} - rata od ${best ? zl(Math.floor(best.installment)) : "..."} (${monthYear()})`,
    description: best
      ? `Ile wynosi rata kredytu hipotecznego ${label}? Porównanie ${items.length} banków. Najniższa rata: ${best.bank}, ${zl(best.installment, 2)}.`
      : `Rata kredytu hipotecznego ${label} w różnych bankach: RRSO, marża i prowizja.`,
    alternates: { canonical: `/kredyt-hipoteczny/${slug}` },
  };
}

export default async function MortgagePreset({ params }: Props) {
  const { slug } = await params;
  const p = parseMPreset(slug);
  if (!p) notFound();
  const q = { ...p, own: M_DEFAULT.own, sort: "rata" as const };
  return (
    <main>
      <MortgageComparator
        q={q}
        title={
          <>
            Kredyt hipoteczny {zl(p.amount)} <span>na {yearsLabel(p.years)}</span>
          </>
        }
        lead={`Sprawdź, ile wyniesie rata kredytu ${zl(p.amount)} spłacanego przez ${yearsLabel(p.years)} przy 20% wkładu własnego. Oferty od najniższej raty.`}
      />
      <MortgageGuide />
    </main>
  );
}
