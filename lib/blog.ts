import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const DIR = path.join(process.cwd(), "content", "blog");

export type Calc =
  | { typ: "gotowkowy" | "konsolidacyjny"; kwota: number; okres: number }
  | { typ: "hipoteczny"; kwota: number; lata: number; wklad?: number };

export type Post = {
  slug: string;
  title: string;
  description: string;
  order: number;
  category: string;
  readMinutes: number;
  calc?: Calc;
  html: string;
};

function readingTime(text: string): number {
  return Math.max(2, Math.round(text.split(/\s+/).length / 200));
}

export function getPosts(): Post[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const raw = fs.readFileSync(path.join(DIR, f), "utf8");
      const { data, content } = matter(raw);
      return {
        slug: f.replace(/\.md$/, ""),
        title: String(data.title),
        description: String(data.description),
        order: Number(data.order ?? 99),
        category: String(data.category ?? "Poradnik"),
        readMinutes: readingTime(content),
        calc: data.calc as Calc | undefined,
        html: marked.parse(content, { async: false }) as string,
      };
    })
    .sort((a, b) => a.order - b.order);
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

export function calcLink(c: Calc): string {
  if (c.typ === "hipoteczny") return `/kredyt-hipoteczny?kwota=${c.kwota}&lata=${c.lata}&wklad=${c.wklad ?? 20}`;
  const t = c.typ === "konsolidacyjny" ? "&typ=konsolidacyjny" : "";
  return `/?kwota=${c.kwota}&okres=${c.okres}${t}`;
}
