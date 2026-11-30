import type { MetadataRoute } from "next";
import { DEFAULT_AMOUNT, DEFAULT_PERIOD, getLoans, presetSlug, seoPresets } from "@/lib/sp";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://czasnapozyczke.pl";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const loans = await getLoans({ amount: DEFAULT_AMOUNT, period: DEFAULT_PERIOD });
  return [
    { url: `${SITE}/`, changeFrequency: "daily", priority: 1 },
    ...seoPresets().map((p) => ({
      url: `${SITE}/pozyczka/${presetSlug(p.amount, p.period)}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...loans.map((l) => ({ url: `${SITE}/kredyt/${l.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
