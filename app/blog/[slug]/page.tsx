import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { calcLink, getPost, getPosts } from "@/lib/blog";
import { periodLabel, zl } from "@/lib/sp";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { type: "article", title: p.title, description: p.description },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) notFound();
  const others = getPosts().filter((x) => x.slug !== slug).slice(0, 3);
  const c = p.calc;
  const calcText = c
    ? c.typ === "hipoteczny"
      ? `Kredyt hipoteczny ${zl(c.kwota)} na ${c.lata} lat`
      : `${c.typ === "konsolidacyjny" ? "Kredyt konsolidacyjny" : "Pożyczka"} ${zl(c.kwota)} na ${periodLabel(c.okres)}`
    : "";
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: p.description,
    publisher: { "@type": "Organization", name: "CzasNaPozyczke.pl" },
  };

  return (
    <main className="post">
      <div className="wrap post-wrap">
        <nav className="crumbs">
          <Link href="/blog">Poradnik</Link> / <span>{p.category}</span>
        </nav>
        <header className="post-header">
          <span className="post-cat">{p.category}</span>
          <h1>{p.title}</h1>
          <p className="lead">{p.description}</p>
          <span className="post-meta">{p.readMinutes} min czytania</span>
        </header>

        <div className="post-layout">
          <article className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
          {c && (
            <aside className="post-side">
              <div className="side-box">
                <span className="side-k">Sprawdź oferty</span>
                <strong>{calcText}</strong>
                <p>Porównaj ratę, RRSO i całkowity koszt w bankach. Bez rejestracji.</p>
                <Link className="btn btn-wide" href={calcLink(c)}>
                  Porównaj oferty
                </Link>
              </div>
            </aside>
          )}
        </div>

        {c && (
          <div className="post-cta">
            <div>
              <strong>Gotowy porównać konkretne oferty?</strong>
              <span>{calcText} - zobacz ratę i koszt w każdym banku.</span>
            </div>
            <Link className="btn" href={calcLink(c)}>
              Otwórz kalkulator
            </Link>
          </div>
        )}

        {others.length > 0 && (
          <section className="post-more">
            <h2>Przeczytaj też</h2>
            <ul className="post-grid">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/blog/${o.slug}`} className="post-card">
                    <span className="post-cat">{o.category}</span>
                    <h3>{o.title}</h3>
                    <span className="post-meta">{o.readMinutes} min czytania</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </main>
  );
}
