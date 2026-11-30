import Link from "next/link";

export default function NotFound() {
  return (
    <main className="nf wrap">
      <h1>Nie znaleźliśmy tej strony</h1>
      <p>Oferta mogła się zakończyć albo adres jest nieprawidłowy.</p>
      <p>
        <Link className="btn" href="/">Porównaj aktualne oferty</Link>
      </p>
    </main>
  );
}
