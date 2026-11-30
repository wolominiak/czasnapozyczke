import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Comparator from "../../comparator";
import Guide from "../../guide";
import { getLoans, monthYear, parsePreset, periodLabel, seoPresets, presetSlug, zl } from "@/lib/sp";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return seoPresets().map((p) => ({ slug: presetSlug(p.amount, p.period) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = parsePreset(slug);
  if (!p) return {};
  const loans = await getLoans(p);
  const best = loans[0];
  const label = `${zl(p.amount)} na ${periodLabel(p.period)}`;
  return {
    title: `Pożyczka ${label} - raty od ${best ? zl(Math.floor(best.installment)) : "..."} (${monthYear()})`,
    description: best
      ? `Porównanie ${loans.length} ofert kredytu ${label}. Najtańsza: ${best.bank}, rata ${zl(best.installment, 2)}, całkowity koszt ${zl(best.cost, 2)}.`
      : `Porównanie ofert kredytu gotówkowego ${label}: rata, RRSO i całkowity koszt.`,
    alternates: { canonical: `/pozyczka/${slug}` },
  };
}

export default async function PresetPage({ params }: Props) {
  const { slug } = await params;
  const p = parsePreset(slug);
  if (!p) notFound();
  const q = { ...p, type: "wszystkie" as const, sort: "koszt" as const };
  return (
    <main>
      <Comparator
        q={q}
        title={
          <>
            Pożyczka {zl(p.amount)} <span>na {periodLabel(p.period)}</span>
          </>
        }
        lead={`Sprawdź, ile wyniesie rata i ile oddasz łącznie za ${zl(p.amount)} rozłożone na ${periodLabel(p.period)}. Oferty ułożone od najtańszej.`}
      />
      <Guide />
    </main>
  );
}
