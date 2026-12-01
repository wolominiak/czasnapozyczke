import type { Metadata } from "next";
import Link from "next/link";
import Legal from "../legal";
import { CONTACT_EMAIL, OWNER_NAME, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Regulamin serwisu",
  description: `Zasady korzystania z porównywarki ${SITE_NAME}.`,
  alternates: { canonical: "/regulamin" },
};

export default function Page() {
  return (
    <Legal title="Regulamin serwisu" lead="Zasady korzystania z porównywarki. Najważniejsze: korzystanie jest bezpłatne, a o kredycie zawsze decyduje bank.">
      <h2>1. Postanowienia ogólne</h2>
      <p>
        Serwis {SITE_NAME} prowadzi {OWNER_NAME} jako osoba prywatna. Kontakt:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
      <p>
        Serwis to bezpłatna porównywarka kredytów gotówkowych, konsolidacyjnych i hipotecznych, pożyczek pozabankowych (chwilówek) oraz poradnik o
        kredytach. Korzystanie z serwisu nie wymaga rejestracji ani podawania danych osobowych.
      </p>

      <h2>2. Czym jest, a czym nie jest serwis</h2>
      <ul>
        <li>Serwis prezentuje oferty banków, instytucji pożyczkowych i innych instytucji finansowych oraz przykładowe wyliczenia rat i kosztów.</li>
        <li>
          <strong>Serwis nie udziela kredytów ani pożyczek</strong>, nie zawiera umów w imieniu kredytodawców i nie
          przyjmuje wniosków kredytowych. Wniosek składasz bezpośrednio na stronie banku lub partnera.
        </li>
        <li>
          Treści w serwisie, w tym artykuły w <Link href="/blog">poradniku</Link>, mają charakter informacyjny i nie są
          indywidualnym doradztwem finansowym ani prawnym.
        </li>
      </ul>

      <h2>3. Dane o ofertach</h2>
      <ul>
        <li>
          Dane o ofertach pochodzą od banków i partnerów finansowych i są odświeżane automatycznie, zwykle co godzinę.
        </li>
        <li>
          Wyliczenia rat, RRSO i kosztów są przykładowe. Ostateczne warunki kredytu ustala bank po ocenie Twojej zdolności
          kredytowej. Przed podpisaniem umowy zapoznaj się z formularzem informacyjnym i umową.
        </li>
        <li>
          Dokładamy starań, żeby dane były aktualne i poprawne, ale nie możemy zagwarantować, że oferta w banku nie
          zmieniła się w międzyczasie. W razie różnic wiążące są informacje podane przez bank.
        </li>
        <li>
          Zasady układania ofert opisujemy na stronie <Link href="/jak-tworzymy-ranking">Jak tworzymy ranking</Link>.
        </li>
      </ul>

      <h2>4. Linki partnerskie</h2>
      <p>
        Część linków w serwisie to linki partnerskie. Jeśli przez taki link złożysz wniosek lub zawrzesz umowę, prowadzący
        serwis może otrzymać wynagrodzenie od banku lub partnera. <strong>Nie zmienia to warunków Twojego kredytu</strong>{" "}
        i nie płacisz za to nic więcej.
      </p>

      <h2>5. Odpowiedzialność</h2>
      <ul>
        <li>
          Decyzja o zaciągnięciu kredytu należy wyłącznie do Ciebie. Prowadzący serwis nie odpowiada za decyzje podjęte na
          podstawie treści serwisu ani za działania banków i partnerów.
        </li>
        <li>
          Prowadzący serwis nie odpowiada za treści i działanie stron zewnętrznych, na które prowadzą linki.
        </li>
        <li>Mogą zdarzać się przerwy w działaniu serwisu, na przykład z powodu prac technicznych.</li>
      </ul>

      <h2>6. Wymagania techniczne</h2>
      <p>Do korzystania z serwisu wystarczy urządzenie z dostępem do internetu i aktualna przeglądarka internetowa.</p>

      <h2>7. Prawa autorskie</h2>
      <p>
        Teksty, układ graficzny i kod serwisu są chronione prawem autorskim. Kopiowanie artykułów w całości lub w części
        bez zgody jest zabronione. Nazwy i logotypy banków należą do ich właścicieli i są używane wyłącznie w celu
        identyfikacji ofert.
      </p>

      <h2>8. Uwagi i reklamacje</h2>
      <p>
        Jeśli zauważysz błąd w danych albo masz uwagi do działania serwisu, napisz na{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Odpowiadamy zwykle w ciągu kilku dni roboczych.
        Reklamacje dotyczące kredytu składasz w banku, z którym zawarłeś umowę.
      </p>

      <h2>9. Postanowienia końcowe</h2>
      <p>
        Regulamin może się zmieniać, na przykład po dodaniu nowych funkcji. Aktualna wersja jest zawsze dostępna na tej
        stronie. Zasady przetwarzania danych opisuje <Link href="/polityka-prywatnosci">polityka prywatności</Link>. W
        sprawach nieuregulowanych stosuje się przepisy prawa polskiego.
      </p>
    </Legal>
  );
}
