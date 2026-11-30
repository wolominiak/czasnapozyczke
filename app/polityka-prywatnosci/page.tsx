import type { Metadata } from "next";
import Link from "next/link";
import Legal from "../legal";
import { CONTACT_EMAIL, OWNER_NAME, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Polityka prywatności",
  description: `Jak ${SITE_NAME} przetwarza dane osobowe i jakie masz prawa.`,
  alternates: { canonical: "/polityka-prywatnosci" },
};

export default function Page() {
  return (
    <Legal title="Polityka prywatności" lead="Krótko i konkretnie: jakie dane mogą być przetwarzane, w jakim celu i jakie masz prawa.">
      <h2>1. Kto jest administratorem danych</h2>
      <p>
        Administratorem danych osobowych w serwisie {SITE_NAME} jest {OWNER_NAME}, osoba prywatna prowadząca ten serwis.
        We wszystkich sprawach dotyczących danych osobowych możesz pisać na adres{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>2. Jakie dane zbieramy</h2>
      <p>
        <strong>Serwis nie wymaga rejestracji i nie zawiera formularzy, w których podajesz dane osobowe.</strong> Kwota i
        okres, które wpisujesz w kalkulatorze, nie są powiązane z Twoją osobą.
      </p>
      <p>Dane mogą być przetwarzane w następujących sytuacjach:</p>
      <ul>
        <li>
          <strong>Odwiedziny strony.</strong> Serwer, na którym działa strona, automatycznie zapisuje podstawowe dane
          techniczne: adres IP, typ przeglądarki, datę i godzinę wizyty oraz adres odwiedzonej podstrony. Służą one do
          zapewnienia działania i bezpieczeństwa serwisu.
        </li>
        <li>
          <strong>Kontakt e-mail.</strong> Jeśli do nas napiszesz, przetwarzamy Twój adres e-mail i treść wiadomości, żeby
          odpowiedzieć.
        </li>
        <li>
          <strong>Przejście do oferty banku.</strong> Gdy klikniesz "Złóż wniosek", zostajesz przekierowany na stronę banku
          lub partnera finansowego przez link partnerski. Od tego momentu Twoje dane przetwarza bank lub partner, zgodnie
          z własną polityką prywatności. Nie przekazujemy im żadnych Twoich danych osobowych.
        </li>
      </ul>

      <h2>3. Cel i podstawa prawna</h2>
      <ul>
        <li>
          Zapewnienie działania i bezpieczeństwa serwisu: prawnie uzasadniony interes administratora (art. 6 ust. 1 lit. f
          RODO).
        </li>
        <li>Odpowiedź na wiadomość: prawnie uzasadniony interes administratora (art. 6 ust. 1 lit. f RODO).</li>
      </ul>

      <h2>4. Komu mogą być przekazane dane</h2>
      <ul>
        <li>
          <strong>Dostawcy hostingu</strong> (Vercel Inc.), na którego serwerach działa strona. Dostawca może przetwarzać
          dane poza Europejskim Obszarem Gospodarczym, na podstawie standardowych klauzul umownych lub innych mechanizmów
          przewidzianych w RODO.
        </li>
        <li>
          <strong>Dostawcy usługi e-mail</strong>, jeśli do nas piszesz.
        </li>
        <li>
          <strong>Serwisom, z których ładowane są logotypy banków.</strong> Przy wyświetlaniu logo Twoja przeglądarka
          pobiera obrazek z serwera partnera, który może zobaczyć Twój adres IP.
        </li>
      </ul>
      <p>Nie sprzedajemy danych i nie przekazujemy ich nikomu w celach marketingowych.</p>

      <h2>5. Pliki cookies</h2>
      <p>
        Serwis {SITE_NAME} sam nie zapisuje plików cookies służących do śledzenia ani reklamy. Po przejściu na stronę banku
        lub partnera przez link "Złóż wniosek" ten serwis może zapisać własne pliki cookies, na przykład żeby rozpoznać, że
        trafiłeś do niego z naszej strony. Zasady ich używania opisuje polityka prywatności danego serwisu.
      </p>
      <p>
        Pliki cookies możesz w każdej chwili usunąć lub zablokować w ustawieniach przeglądarki. Jeśli w przyszłości
        dodamy narzędzia analityczne, zaktualizujemy tę politykę i poprosimy o zgodę tam, gdzie jest wymagana.
      </p>

      <h2>6. Jak długo przechowujemy dane</h2>
      <ul>
        <li>Dane techniczne w logach serwera: przez okres ustalony przez dostawcę hostingu, zwykle kilka tygodni.</li>
        <li>Korespondencja e-mail: do czasu zakończenia sprawy, a potem przez okres, w którym mogą pojawić się roszczenia.</li>
      </ul>

      <h2>7. Twoje prawa</h2>
      <p>Masz prawo do:</p>
      <ul>
        <li>dostępu do swoich danych i otrzymania ich kopii,</li>
        <li>sprostowania danych,</li>
        <li>usunięcia danych,</li>
        <li>ograniczenia przetwarzania,</li>
        <li>wniesienia sprzeciwu wobec przetwarzania,</li>
        <li>przenoszenia danych,</li>
        <li>
          wniesienia skargi do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa), jeśli uważasz, że
          przetwarzamy Twoje dane niezgodnie z prawem.
        </li>
      </ul>
      <p>
        Żeby skorzystać z tych praw, napisz na <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>8. Zmiany polityki</h2>
      <p>
        Możemy aktualizować tę politykę, na przykład gdy dodamy nowe funkcje serwisu. Aktualna wersja jest zawsze dostępna
        na tej stronie. Zobacz też <Link href="/regulamin">regulamin serwisu</Link>.
      </p>
    </Legal>
  );
}
