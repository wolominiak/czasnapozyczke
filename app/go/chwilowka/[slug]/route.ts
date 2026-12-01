import { NextResponse } from "next/server";
import { getPaydayLoans } from "@/lib/comperia";

// Ukrywa link partnerski: przycisk prowadzi na /go/chwilowka/..., a stąd przekierowujemy do pożyczkodawcy
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const offer = (await getPaydayLoans()).find((o) => o.slug === slug);
  if (!offer?.link) return NextResponse.redirect(new URL("/chwilowki", req.url), 302);
  return NextResponse.redirect(offer.link, 302);
}
