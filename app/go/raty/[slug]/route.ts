import { NextResponse } from "next/server";
import { getInstallments } from "@/lib/sp-xml";

// Ukrywa link partnerski pożyczek ratalnych
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const offer = (await getInstallments()).find((o) => o.slug === slug);
  if (!offer?.link) return NextResponse.redirect(new URL("/pozyczki-ratalne", req.url), 302);
  return NextResponse.redirect(offer.link, 302);
}
