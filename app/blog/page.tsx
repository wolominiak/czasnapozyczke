import type { Metadata } from "next";
import Link from "next/link";
import { getPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Poradnik kredytowy - jak pożyczać mądrze",
  description:
    "Proste wyjaśnienia o kredytach gotówkowych, konsolidacyjnych i hipotecznych: RRSO, zdolność kredytowa, BIK, wkład własny, wcześniejsza spłata.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndex() {
  const posts = getPosts();
  const [first, ...rest] = posts;
  return (
    <main className="blog">
      <section className="blog-head">
        <div className="wrap">
          <p className="kicker">Poradnik</p>
          <h1>Pożyczaj mądrze</h1>
          <p className="lead">
            Wszystko, co warto wiedzieć przed podpisaniem umowy kredytowej, opisane prostymi słowami. Bez
            bankowego żargonu i bez owijania w bawełnę.
          </p>
        </div>
      </section>
      <div className="wrap">
        {first && (
          <Link href={`/blog/${first.slug}`} className="post-feature">
            <span className="post-cat">{first.category}</span>
            <h2>{first.title}</h2>
            <p>{first.description}</p>
            <span className="post-meta">{first.readMinutes} min czytania · Czytaj dalej</span>
          </Link>
        )}
        <ul className="post-grid">
          {rest.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="post-card">
                <span className="post-cat">{p.category}</span>
                <h2>{p.title}</h2>
                <p>{p.description}</p>
                <span className="post-meta">{p.readMinutes} min czytania</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
