import type { Metadata } from "next";
import Link from "next/link";
import Legal from "../legal";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "O nas",
  description: `Czym jest ${SITE_NAME} i dlaczego porównujemy kredyty po całkowitym koszcie.`,
  alternates: { canonical: "/o-nas" },
};

export default function Page() {
  return (
    <Legal title="O nas" lead="Niezależna porównywarka, która pokazuje, ile naprawdę kosztuje kredyt.">
      <p>
        {SITE_NAME} powstał z prostej obserwacji: większość ludzi wybiera kredyt po wysokości raty albo po oprocentowaniu
        z reklamy. A to często nie jest najtańsza opcja. Prowizja, ubezpieczenie czy dłuższy okres spłaty potrafią
        podnieść koszt o tysiące złotych.
      </p>

      <h2>Co robimy</h2>
      <ul>
        <li>
          <strong>Porównujemy oferty banków</strong> dla kwoty i okresu, które wybierzesz: kredyty gotówkowe,
          konsolidacyjne i hipoteczne.
        </li>
        <li>
          <strong>Domyślnie układamy je od najniższego całkowitego kosztu</strong>, czyli od tego, ile oddasz ponad
          pożyczoną kwotę.
        </li>
        <li>
          <strong>Piszemy prosty poradnik</strong> o tym, jak działa RRSO, zdolność kredytowa, BIK czy wcześniejsza spłata.
          Bez żargonu.
        </li>
      </ul>

      <h2>Czego nie robimy</h2>
      <ul>
        <li>Nie udzielamy kredytów i nie pośredniczymy w ich zawieraniu.</li>
        <li>Nie zbieramy Twoich danych osobowych. Do porównania nie musisz się rejestrować.</li>
        <li>Nie pobieramy żadnych opłat od użytkowników.</li>
      </ul>

      <h2>Jak zarabiamy</h2>
      <p>
        Część linków do banków to linki partnerskie. Jeśli złożysz przez nie wniosek, możemy dostać wynagrodzenie od banku
        lub partnera. Dzięki temu serwis jest bezpłatny. Nie wpływa to ani na warunki Twojego kredytu, ani na kolejność
        ofert. Szczegóły opisujemy na stronie <Link href="/jak-tworzymy-ranking">Jak tworzymy ranking</Link>.
      </p>

      <h2>Kontakt</h2>
      <p>
        Masz pytanie, zauważyłeś błąd albo masz pomysł, co dodać? Napisz na{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </Legal>
  );
}
