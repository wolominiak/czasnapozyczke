import { NextResponse } from "next/server";
import { comperiaRaw } from "@/lib/comperia";

// Tymczasowy podgląd surowej odpowiedzi ComperiaLead. Wymaga ?token=DEBUG_TOKEN. Usunąć po integracji.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url);
  if (!process.env.DEBUG_TOKEN || u.searchParams.get("token") !== process.env.DEBUG_TOKEN) {
    return new NextResponse("Not found", { status: 404 });
  }
  const produkt = u.searchParams.get("produkt") || "chw";
  const polecenie = u.searchParams.get("polecenie") || "wyniki";
  const params: Record<string, string> = { polecenie, produkt, ilosc: u.searchParams.get("ilosc") || "100", strona: "1" };
  const id = u.searchParams.get("id_oferty");
  if (id) params.id_oferty = id;
  const r = await comperiaRaw(params, 0);
  let pretty = r.text;
  try {
    pretty = JSON.stringify(JSON.parse(r.text), null, 2);
  } catch {}
  return new NextResponse(`HTTP ${r.status}\n\n${pretty}`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
