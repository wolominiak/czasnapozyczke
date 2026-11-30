import { NextResponse } from "next/server";
import { getLoanBySlug, leadUrl } from "@/lib/sp";

// Przekierowanie do wniosku w banku przez link partnerski System Partnerski
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const u = new URL(req.url);
  const amount = parseInt(u.searchParams.get("kwota") ?? "", 10) || undefined;
  const period = parseInt(u.searchParams.get("okres") ?? "", 10) || undefined;
  const loan = await getLoanBySlug(slug, amount, period);
  const target = loan ? leadUrl(loan) : "";
  if (!target) {
    return NextResponse.redirect(new URL(loan ? `/kredyt/${slug}` : "/", req.url), 302);
  }
  return NextResponse.redirect(target, 302);
}
