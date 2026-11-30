import Link from "next/link";

export default function Legal({ title, lead, children }: { title: string; lead?: string; children: React.ReactNode }) {
  return (
    <main className="post">
      <div className="wrap post-wrap">
        <nav className="crumbs">
          <Link href="/">Strona główna</Link> / <span>{title}</span>
        </nav>
        <header className="post-header">
          <h1>{title}</h1>
          {lead && <p className="lead">{lead}</p>}
        </header>
        <article className="prose legal">{children}</article>
      </div>
    </main>
  );
}
