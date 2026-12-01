import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { getBanks } from "@/lib/banks";
import { getMortgages, M_DEFAULT, mPresetSlug, mSeoPresets } from "@/lib/mortgage";
import { DEFAULT_AMOUNT, DEFAULT_PERIOD, getLoans, presetSlug, seoPresets } from "@/lib/sp";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://czasnapozyczke.pl";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const loans = await getLoans({ amount: DEFAULT_AMOUNT, period: DEFAULT_PERIOD });
  const mortgages = await getMortgages({ amount: M_DEFAULT.amount, years: M_DEFAULT.years, own: M_DEFAULT.own });
  return [
    { url: `${SITE}/`, changeFrequency: "daily", priority: 1 },
    ...seoPresets().map((p) => ({
      url: `${SITE}/pozyczka/${presetSlug(p.amount, p.period)}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...["o-nas", "jak-tworzymy-ranking", "kontakt", "regulamin", "polityka-prywatnosci"].map((p) => ({
      url: `${SITE}/${p}`,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
    { url: `${SITE}/chwilowki`, changeFrequency: "daily" as const, priority: 0.9 },
    { url: `${SITE}/pozyczki-ratalne`, changeFrequency: "daily" as const, priority: 0.85 },
    { url: `${SITE}/banki`, changeFrequency: "daily" as const, priority: 0.8 },
    ...(await getBanks()).map((b) => ({ url: `${SITE}/bank/${b.slug}`, changeFrequency: "daily" as const, priority: 0.85 })),
    { url: `${SITE}/blog`, changeFrequency: "weekly" as const, priority: 0.8 },
    ...getPosts().map((p) => ({ url: `${SITE}/blog/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${SITE}/kredyt-hipoteczny`, changeFrequency: "daily" as const, priority: 0.95 },
    ...mSeoPresets().map((p) => ({
      url: `${SITE}/kredyt-hipoteczny/${mPresetSlug(p.amount, p.years)}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...mortgages.map((m) => ({ url: `${SITE}/hipoteka/${m.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...loans.map((l) => ({ url: `${SITE}/kredyt/${l.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
