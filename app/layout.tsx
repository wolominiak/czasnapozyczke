import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/schibsted-grotesk";
import "./globals.css";
import MobileMenu from "./mobile-menu";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://czasnapozyczke.pl";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Porównywarka pożyczek i kredytów gotówkowych | CzasNaPozyczke.pl",
    template: "%s | CzasNaPozyczke.pl",
  },
  description:
    "Porównaj pożyczki i kredyty gotówkowe w bankach. Wpisz kwotę i okres, a zobaczysz ratę, RRSO i całkowity koszt każdej oferty.",
  openGraph: { siteName: "CzasNaPozyczke.pl", locale: "pl_PL", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0d3b2c" };

function Logo() {
  return (
    <Link href="/" className="logo" aria-label="CzasNaPozyczke.pl - strona główna">
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden>
        <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M16 8v8l6 4" fill="none" stroke="var(--sand)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span>
        czasna<b>pozyczke</b>
      </span>
    </Link>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body>
        <header className="top">
          <div className="wrap">
            <Logo />
            <nav className="desk">
              <Link href="/">Pożyczki</Link>
              <Link href="/kredyt-hipoteczny">Kredyt hipoteczny</Link>
              <Link href="/chwilowki">Chwilówki</Link>
              <Link href="/banki">Banki</Link>
              <Link href="/blog">Poradnik</Link>
            </nav>
            <MobileMenu />
          </div>
        </header>
        {children}
        <footer>
          <div className="wrap foot-grid">
            <div>
              <Logo />
              <p>
                Niezależna porównywarka kredytów gotówkowych, konsolidacyjnych, hipotecznych i chwilówek. Nie udzielamy kredytów i nie
                pośredniczymy w ich udzielaniu - pokazujemy oferty banków, a wniosek składasz bezpośrednio u nich.
              </p>
            </div>
            <div>
              <p>
                Dane o produktach pochodzą od banków i partnerów finansowych i są odświeżane automatycznie. Część linków
                to linki partnerskie - jeśli złożysz przez nie wniosek, możemy otrzymać wynagrodzenie. Nie wpływa to
                na warunki kredytu ani na kolejność ofert.
              </p>
              <p>
                Przed podpisaniem umowy zapoznaj się z formularzem informacyjnym banku. Pożyczaj odpowiedzialnie -
                rata nie powinna przekraczać kwoty, którą możesz spokojnie odkładać co miesiąc.
              </p>
              <nav className="foot-links">
                <Link href="/o-nas">O nas</Link>
                <Link href="/jak-tworzymy-ranking">Jak tworzymy ranking</Link>
                <Link href="/chwilowki">Chwilówki</Link>
                <Link href="/pozyczki-ratalne">Pożyczki ratalne</Link>
                <Link href="/banki">Banki</Link>
                <Link href="/blog">Poradnik</Link>
                <Link href="/kontakt">Kontakt</Link>
                <Link href="/regulamin">Regulamin</Link>
                <Link href="/polityka-prywatnosci">Polityka prywatności</Link>
              </nav>
              <p className="copy">© {new Date().getFullYear()} czasnapozyczke.pl</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
