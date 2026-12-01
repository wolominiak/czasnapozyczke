"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS: [string, string, string][] = [
  ["/", "Pożyczki i kredyty gotówkowe", "Porównaj ratę i całkowity koszt"],
  ["/?typ=konsolidacyjny", "Kredyty konsolidacyjne", "Połącz kilka rat w jedną"],
  ["/kredyt-hipoteczny", "Kredyt hipoteczny", "Rata, marża i RRSO w bankach"],
  ["/chwilowki", "Chwilówki", "Pierwsza pożyczka nawet za 0 zł"],
  ["/pozyczki-ratalne", "Pożyczki ratalne", "Pozabankowe pożyczki na raty"],
  ["/banki", "Banki", "Wszystkie oferty wybranego banku"],
  ["/blog", "Poradnik", "Jak pożyczać mądrze"],
];

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={`burger ${open ? "is-open" : ""}`}
        aria-label={open ? "Zamknij menu" : "Otwórz menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
        <span />
      </button>
      <div id="mobile-menu" className={`mmenu ${open ? "is-open" : ""}`} hidden={!open}>
        <nav>
          {LINKS.map(([href, label, sub]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>
              <strong>{label}</strong>
              <span>{sub}</span>
            </Link>
          ))}
        </nav>
        <Link href="/#oferty" className="btn btn-wide" onClick={() => setOpen(false)}>
          Porównaj oferty
        </Link>
      </div>
    </>
  );
}
