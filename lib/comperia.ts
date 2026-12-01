// ComperiaLead API: https://www.comperialead.pl/apicl/ (POST, form-urlencoded)
// Klucz jest przypisany do domeny, dlatego zawsze wysyłamy host czasnapozyczke.pl
const CL_URL = "https://www.comperialead.pl/apicl/";

import { getSpPayday } from "./sp-xml";

export async function comperiaRaw(params: Record<string, string>, revalidate = 3600): Promise<{ status: number; text: string }> {
  const key = process.env.COMPERIA_API_KEY;
  if (!key) return { status: 0, text: "Brak COMPERIA_API_KEY" };
  const body = new URLSearchParams({
    format: "json",
    ...params,
    api: key,
    host: process.env.COMPERIA_HOST || "czasnapozyczke.pl",
  });
  try {
    const res = await fetch(CL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "Mozilla/5.0 (compatible; czasnapozyczke.pl)",
      },
      body,
      next: { revalidate },
    });
    return { status: res.status, text: await res.text() };
  } catch (e) {
    return { status: -1, text: String(e) };
  }
}

// ---------- chwilówki (produkt chw) ----------

type RawPayday = {
  id_oferty: string;
  bank: string;
  oferta: string;
  link: string;
  logotyp?: string;
  kwota_min?: string;
  kwota_max?: string;
  okres_min?: string;
  okres_max?: string;
  czestotliwosc_splaty?: string;
  zaswiadczenie_o_zarobkach?: string;
  bik?: string;
  kanal_sprzedazy?: string;
  dodatkowe_informacje?: string;
};

export type Payday = {
  id: string;
  slug: string;
  lender: string;
  name: string;
  logo: string;
  link: string;
  amountMin: number;
  amountMax: number;
  amountMaxReturning: number; // limit dla stałych klientów, jeśli podany w opisie
  periodMinDays: number;
  periodMaxDays: number; // 0 = brak danych
  periodLabel: string;
  repayment: string;
  noIncomeProof?: boolean; // brak = nie wiadomo
  checksBik?: boolean; // brak = nie wiadomo
  firstFree: boolean;
  online: boolean;
  info: string[];
  rrso?: number;
  example?: string;
  freeMax?: number;
  source: "comperia" | "sp";
};

const n = (v?: string) => {
  const x = parseFloat(String(v ?? "").replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(x) ? x : 0;
};

// "1 dzień", "30 dni", "12 miesięcy", "2 lata" -> dni
export function toDays(v?: string): number {
  const s = String(v ?? "").toLowerCase();
  const x = n(s.replace(/[^\d,.]/g, ""));
  if (!x) return 0;
  if (/mies/.test(s)) return Math.round(x * 30);
  if (/lat|rok/.test(s)) return Math.round(x * 365);
  if (/tydz/.test(s)) return Math.round(x * 7);
  return Math.round(x);
}

function lines(html?: string): string[] {
  return String(html ?? "")
    .replace(/\r/g, "")
    .split(/<br\s*\/?>|\n/i)
    .map((l) =>
      l
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/[–—]/g, "-")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter(Boolean);
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/ą/g, "a").replace(/ć/g, "c").replace(/ę/g, "e").replace(/ł/g, "l").replace(/ń/g, "n")
    .replace(/ó/g, "o").replace(/ś/g, "s").replace(/[źż]/g, "z")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// "kolejne wnioski do 4 000 zł", "dla stałych klientów do 4000 zł", "od drugiej pożyczki: 3500 zł"
function returningLimit(info: string[], max: number): number {
  let best = 0;
  for (const l of info) {
    if (!/kolejn|stał|drugiej|następn|powraca/i.test(l)) continue;
    for (const m of l.matchAll(/(\d{1,3}(?:[\s.]\d{3})+|\d{3,6})\s*zł/gi)) {
      const v = parseInt(m[1].replace(/[\s.]/g, ""), 10);
      if (v > best) best = v;
    }
  }
  return best > max ? best : 0;
}

// wpisy techniczne Comperii (formularze doradcy), a nie oferty pożyczkodawców
const HIDDEN = /comperia doradca/i;

export async function getPaydayLoans(): Promise<Payday[]> {
  const [cl, sp] = await Promise.all([getComperiaPayday(), getSpPayday()]);
  // ta sama firma w obu programach - zostawiamy wersję z System Partnerski (ma RRSO i przykład reprezentatywny)
  const key = (l: string) => l.toLowerCase().replace(/\.pl$|\s+s\.?a\.?$/g, "").replace(/[^a-z0-9ąćęłńóśźż]/g, "");
  const spKeys = new Set(sp.map((o) => key(o.lender)));
  const all = [...sp, ...cl.filter((o) => !spKeys.has(key(o.lender)))];
  return all.sort(
    (a, b) => Number(b.firstFree) - Number(a.firstFree) || (b.freeMax ?? 0) - (a.freeMax ?? 0) || b.amountMax - a.amountMax,
  );
}

async function getComperiaPayday(): Promise<Payday[]> {
  let raw: RawPayday[] = [];
  if (process.env.COMPERIA_API_KEY) {
    const r = await comperiaRaw({ polecenie: "wyniki", produkt: "chw", ilosc: "100", strona: "1" });
    try {
      const data = JSON.parse(r.text);
      raw = data?.odpowiedz?.oferty ?? [];
    } catch {
      console.error("ComperiaLead chw: niepoprawna odpowiedź", r.status, r.text.slice(0, 200));
    }
  } else if (process.env.SP_MOCK === "1") {
    raw = MOCK;
  }

  const out: Payday[] = [];
  const seen = new Set<string>();
  for (const r of raw) {
    if (!r.link || HIDDEN.test(r.bank) || seen.has(r.id_oferty)) continue;
    seen.add(r.id_oferty);
    const info = lines(r.dodatkowe_informacje);
    const all = `${r.oferta} ${info.join(" ")}`;
    const lender = r.bank.replace(/\s+S\.?A\.?$/i, "").trim();
    out.push({
      id: r.id_oferty,
      slug: slug(`${lender}-${r.id_oferty}`),
      lender,
      name: r.oferta.trim(),
      logo: r.logotyp ? (r.logotyp.startsWith("//") ? `https:${r.logotyp}` : r.logotyp).replace(/ /g, "%20") : "",
      link: r.link,
      amountMin: n(r.kwota_min),
      amountMax: n(r.kwota_max),
      amountMaxReturning: returningLimit(info, n(r.kwota_max)),
      periodMinDays: toDays(r.okres_min),
      periodMaxDays: toDays(r.okres_max),
      periodLabel: [r.okres_min, r.okres_max].filter(Boolean).join(" - "),
      repayment: (r.czestotliwosc_splaty ?? "").trim(),
      noIncomeProof: (r.zaswiadczenie_o_zarobkach ?? "").toLowerCase() === "nie",
      checksBik: (r.bik ?? "").toLowerCase() === "tak",
      firstFree: /za darmo|za 0 ?zł|bez żadnych (dodatkowych )?opłat|0 ?zł kosztów|darmow/i.test(all),
      online: /elektron|online|internet/i.test(r.kanal_sprzedazy ?? ""),
      info,
      source: "comperia",
    });
  }
  return out;
}

const MOCK: RawPayday[] = [
  { id_oferty: "288", bank: "Vivus.pl", oferta: "Vivus - Szybka pożyczka", link: "https://example.com/vivus", logotyp: "//www.comperialead.pl/img/bank_logo/vivuspl.png", kwota_min: "100", kwota_max: "1600", okres_min: "1 dzień", okres_max: "30 dni", czestotliwosc_splaty: "Określona w umowie", zaswiadczenie_o_zarobkach: "nie", bik: "tak", kanal_sprzedazy: "elektronicznie", dodatkowe_informacje: "Pierwsza pożyczka może być udzielona na kwotę do 1 600 zł. Maksymalnie, w ramach kolejnych wniosków, pożyczyć można do 4 000 zł. Pierwsza pożyczka za darmo - bez żadnych dodatkowych opłat i prowizji. Zawsze można przedłużyć termin spłaty." },
  { id_oferty: "538", bank: "Zylion.pl", oferta: "Zylion.pl", link: "https://example.com/zylion", logotyp: "", kwota_min: "100", kwota_max: "1500", okres_min: "1 dzień", okres_max: "30 dni", czestotliwosc_splaty: "Jednorazowo", zaswiadczenie_o_zarobkach: "nie", bik: "nie", kanal_sprzedazy: "elektronicznie", dodatkowe_informacje: "Pierwsza pożyczka do 1500 za 0 zł!<br>\r\nKwota dostępna od drugiej pożyczki: 3500 zł<br>\r\nPożyczka bez zaświadczeń o dochodach - wystarczy dowód osobisty i telefon komórkowy<br>\r\nDostępność 24/7 (pożyczka wypłacana poprzez szybki przelew)<br>\r\nOferta dla osób w wieku od 22 do 75 lat" },
  { id_oferty: "41", bank: "KASOMAT.PL SA", oferta: "Szybka pożyczka przez Internet", link: "https://example.com/kasomat", logotyp: "//www.comperialead.pl/img/bank_logo/kasomat.png", kwota_min: "500", kwota_max: "1000", okres_min: "1 dzień", okres_max: "30 dni", czestotliwosc_splaty: "jednorazowo", zaswiadczenie_o_zarobkach: "nie", bik: "tak", kanal_sprzedazy: "elektronicznie", dodatkowe_informacje: "Maksymalna kwota pierwszej pożyczki to 1000 zł<br>\r\nDla stałych klientów do 4000 zł<br>\r\nDokumentami potrzebnymi do otrzymania pożyczki są dowód osobisty i wyciąg z konta za okres 3 miesięcy" },
  { id_oferty: "252", bank: "Comperia Doradca Call Center", oferta: "Gotówka z Comperia Doradca", link: "https://example.com/c", logotyp: "", kwota_min: "1", kwota_max: "5000", okres_min: "1 dzień", okres_max: "12 miesięcy", zaswiadczenie_o_zarobkach: "nie", bik: "nie" },
];
