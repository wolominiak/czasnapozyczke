// Plik XML System Partnerski: chwilówki i pożyczki ratalne (nie ma ich w API produktowym)
import { XMLParser } from "fast-xml-parser";
import type { Payday } from "./comperia";

const XML_URL = process.env.SP_XML_URL || "";

export type Installment = {
  id: string;
  slug: string;
  lender: string;
  name: string;
  logo: string;
  link: string;
  amountMin: number;
  amountMax: number;
  monthsMin: number;
  monthsMax: number;
  rrso: number;
  info: string[];
  example: string;
};

type Raw = { id: string; name: string; lender: string; logo: string; link: string; bullets: string[]; example: string; sub: string };

// Ręczne dane tam, gdzie opis w XML jest nieprecyzyjny. Klucz to id produktu z XML.
// amount: [min, max], days/months: [min, max], free: maks. kwota pierwszej darmowej pożyczki, hide: ukryj duplikat
const OVERRIDES: Record<string, { amount?: [number, number]; days?: [number, number]; months?: [number, number]; free?: number; hide?: boolean }> = {
  "1034": { amount: [100, 20000], days: [1, 65], free: 8000 }, // Smart Pożyczka
  "943": { amount: [100, 20000], days: [1, 60], free: 8000 }, // Pożyczka Plus
  "1093": { amount: [700, 20000], days: [7, 65] }, // Szybka Gotówka
  "876": { amount: [100, 6000], days: [1, 61], free: 6000 }, // Wonga chwilówka
  "2704": { amount: [100, 4500], days: [1, 30] }, // Creditu
  "1191": { hide: true }, // Provident - ta sama oferta co 1459
  "1459": { amount: [1000, 30000], months: [12, 48] }, // Provident
  "1546": { amount: [1000, 30000], months: [4, 50] }, // SuperGrosz
  "1332": { amount: [500, 15000], months: [3, 48] }, // Wonga ratalna
  "2603": { amount: [100, 150000], months: [1, 120] }, // taRata
  "1975": { amount: [1000, 150000], months: [24, 120] }, // Smartney
  "2700": { amount: [1000, 150000], months: [3, 120] }, // Miniratka
  "2761": { amount: [1000, 60000], months: [1, 48] }, // RataPro
};

const clean = (s: string) =>
  s
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<sup>.*?<\/sup>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/[–—]/g, "-")
    .replace(/(\D)(\d)/g, (m, a, b) => (/[a-ząćęłńóśźż]/i.test(a) ? `${a} ${b}` : m)) // "wynosi112" -> "wynosi 112"
    .replace(/\s+/g, " ")
    .trim();

const num = (s: string) => parseFloat(s.replace(/\s/g, "").replace(",", "."));

function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/ą/g, "a").replace(/ć/g, "c").replace(/ę/g, "e").replace(/ł/g, "l").replace(/ń/g, "n")
    .replace(/ó/g, "o").replace(/ś/g, "s").replace(/[źż]/g, "z")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function rrsoOf(texts: string[]): number {
  // pierwsza darmowa pożyczka ma "RRSO 0%" - bierzemy RRSO standardowej oferty, jeśli jest
  let zero = false;
  for (const t of texts) {
    for (const m of t.matchAll(/RRSO[^0-9%]{0,60}?(\d{1,3}(?:[.,]\d{1,2})?)\s*%/gi)) {
      const v = num(m[1]);
      if (v > 0) return v;
      zero = true;
    }
  }
  return zero ? 0 : -1;
}

// zakres kwot z opisu, np. "od 1000 zł do 30 000 zł", "do 4500 zł"
function amountOf(texts: string[]): [number, number] {
  const t = texts.join(" ");
  const r = t.match(/od\s+(\d[\d\s]*)\s*(?:zł|pln)?\s*(?:do|-)\s*(\d[\d\s]*)\s*(?:zł|pln)/i);
  if (r) return [num(r[1]), num(r[2])];
  const m = t.match(/do\s+(\d[\d\s]{2,})\s*(?:zł|pln)/i);
  return m ? [0, num(m[1])] : [0, 0];
}

// Plik jest w kodowaniu iso-8859-2 (mimo nagłówka UTF-8), więc dekodujemy bajty według deklaracji z XML
function decode(buf: ArrayBuffer): string {
  const head = new TextDecoder("ascii").decode(buf.slice(0, 100));
  const enc = head.match(/encoding=['"]([^'"]+)/i)?.[1] ?? "utf-8";
  return new TextDecoder(enc).decode(buf);
}

async function fetchXml(): Promise<string> {
  // SP_XML_FILE - tylko do testów lokalnych
  if (process.env.SP_XML_FILE) {
    const b = (await import("node:fs")).readFileSync(process.env.SP_XML_FILE);
    return decode(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  }
  if (!XML_URL) return "";
  const res = await fetch(XML_URL, { next: { revalidate: 3600 } });
  return res.ok ? decode(await res.arrayBuffer()) : "";
}

async function loadRaw(): Promise<Raw[]> {
  try {
    const xml = await fetchXml();
    if (!xml) return [];
    const p = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "", cdataPropName: "cdata", isArray: (n) => ["kategoria", "podkategoria", "produkt"].includes(n) });
    const doc = p.parse(xml);
    const base: string = doc?.oferta?.["base-url"] ?? "";
    const out: Raw[] = [];
    for (const k of doc?.oferta?.kategoria ?? []) {
      for (const sub of k.podkategoria ?? []) {
        for (const pr of sub.produkt ?? []) {
          const opis: string = pr.opis?.cdata ?? (typeof pr.opis === "string" ? pr.opis : "") ?? "";
          const listPart = opis.split(/<p[^>]*disclaimer/i)[0];
          const bullets = [...listPart.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => clean(m[1])).filter(Boolean);
          const discl = opis.match(/disclaimer[^>]*>([\s\S]*)$/i);
          out.push({
            id: String(pr.id),
            name: clean(String(pr.nazwa ?? "")),
            lender: clean(String(pr.dostawca?.nazwa ?? "")),
            logo: pr.dostawca?.logo_duze ?? pr.dostawca?.logo_male ?? "",
            link: pr.linki?.wniosek ? `${base}${pr.linki.wniosek}` : "",
            bullets,
            example: discl ? clean(discl[1]) : "",
            sub: String(sub.nazwa ?? ""),
          });
        }
      }
    }
    return out;
  } catch (e) {
    console.error("SP XML", e);
    return [];
  }
}

export async function getSpPayday(): Promise<Payday[]> {
  const raw = (await loadRaw()).filter((r) => r.sub === "Chwilówki" && r.link && !OVERRIDES[r.id]?.hide);
  return raw.map((r) => {
    const o = OVERRIDES[r.id] ?? {};
    const [aMin, aMax] = o.amount ?? amountOf(r.bullets);
    const all = [...r.bullets, r.example].join(" ");
    const days = o.days ?? [0, 0];
    return {
      id: `sp-${r.id}`,
      slug: slug(`${r.lender}-${r.id}`),
      lender: r.lender,
      name: r.name,
      logo: r.logo,
      link: r.link,
      amountMin: aMin,
      amountMax: aMax,
      amountMaxReturning: 0,
      periodMinDays: days[0],
      periodMaxDays: days[1],
      periodLabel: days[1] ? `${days[0] || 1} - ${days[1]} dni` : "",
      repayment: "jednorazowo",
      noIncomeProof: /bez zaświadcze/i.test(all) ? true : undefined,
      firstFree: !!o.free || /za darmo|RRSO 0%|za 0 zł/i.test(r.bullets.join(" ")),
      freeMax: o.free,
      online: true,
      info: r.bullets.filter((b) => !/^RRSO/i.test(b)),
      rrso: rrsoOf(r.bullets),
      example: r.example,
      source: "sp" as const,
    };
  });
}

export async function getInstallments(): Promise<Installment[]> {
  const raw = (await loadRaw()).filter((r) => r.sub === "Pożyczki ratalne" && r.link && !OVERRIDES[r.id]?.hide);
  return raw
    .map((r) => {
      const o = OVERRIDES[r.id] ?? {};
      const [aMin, aMax] = o.amount ?? amountOf(r.bullets);
      const [mMin, mMax] = o.months ?? [0, 0];
      return {
        id: r.id,
        slug: slug(`${r.lender}-${r.id}`),
        lender: r.lender,
        name: r.name,
        logo: r.logo,
        link: r.link,
        amountMin: aMin,
        amountMax: aMax,
        monthsMin: mMin,
        monthsMax: mMax,
        rrso: Math.max(0, rrsoOf(r.bullets)),
        info: r.bullets.filter((b) => !/^RRSO/i.test(b)),
        example: r.example,
      };
    })
    .sort((a, b) => (a.rrso || 999) - (b.rrso || 999));
}

export function fitsInstallment(i: Installment, amount: number, months: number): boolean {
  return (
    (!i.amountMin || amount >= i.amountMin) &&
    (!i.amountMax || amount <= i.amountMax) &&
    (!i.monthsMin || months >= i.monthsMin) &&
    (!i.monthsMax || months <= i.monthsMax)
  );
}
