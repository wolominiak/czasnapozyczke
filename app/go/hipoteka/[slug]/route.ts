import { NextResponse } from "next/server";
import { getMortgageBySlug, mLeadUrl } from "@/lib/mortgage";
import { parseMQuery } from "@/lib/mortgage-query";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const u = new URL(req.url);
  const q = parseMQuery(Object.fromEntries(u.searchParams));
  const m = await getMortgageBySlug(slug, q);
  const target = m ? mLeadUrl(m) : "";
  if (!target) return NextResponse.redirect(new URL(m ? `/hipoteka/${slug}` : "/kredyt-hipoteczny", req.url), 302);
  return NextResponse.redirect(target, 302);
}
