import type { Metadata } from "next";
import Link from "next/link";
import Legal from "../legal";

export const metadata: Metadata = {
  title: "Jak tworzymy ranking",
  description: "Skąd pochodzą dane o ofertach, jak liczymy koszty i w jakiej kolejności pokazujemy kredyty.",
  alternates: { canonical: "/jak-tworzymy-ranking" },
};

export default function Page() {
  return (
    <Legal title="Jak tworzymy ranking" lead="Pełna przejrzystość: skąd mamy dane, jak liczymy i dlaczego oferty są w takiej kolejności.">
      <h2>Skąd pochodzą dane</h2>
      <p>
        Dane o ofertach pochodzą od banków i partnerów finansowych. Serwis pobiera je automatycznie i odświeża mniej więcej
        co godzinę. Dla każdej kwoty i okresu, które wybierzesz, pokazujemy wyliczenia przygotowane według tabel banków:
        ratę, RRSO, prowizję i całkowitą kwotę do zapłaty.
      </p>

      <h2>Kolejność ofert</h2>
      <p>
        <strong>Kredyty gotówkowe i konsolidacyjne</strong> domyślnie układamy od najniższego całkowitego kosztu, czyli od
        różnicy między tym, co oddasz, a tym, co pożyczasz. Przy takim samym koszcie wyżej jest oferta z niższym RRSO.
      </p>
      <p>
        <strong>Kredyty hipoteczne</strong> domyślnie układamy od najniższej pierwszej raty, bo przy kredytach na 20-30 lat
        to ona najbardziej wpływa na domowy budżet.
      </p>
      <p>
        W obu porównywarkach możesz zmienić sortowanie: po racie, RRSO, całkowitym koszcie albo marży. Możesz też zawęzić
        wyniki filtrami, na przykład "bez prowizji", "na oświadczenie" czy "stała stopa".
      </p>

      <h2>Czy partnerzy płacą za wyższe miejsce?</h2>
      <p>
        Nie. Kolejność wynika wyłącznie z wyliczeń i wybranego sortowania. Za część przekierowań do banków możemy dostać
        wynagrodzenie od partnera, ale nie zmienia to kolejności ofert ani ich warunków.
      </p>

      <h2>Oznaczenia przy ofertach</h2>
      <ul>
        <li>
          <strong>Najniższy koszt</strong> i <strong>najniższa rata</strong> - oferta z najlepszym wynikiem dla wybranych
          parametrów.
        </li>
        <li>
          <strong>Bez prowizji, na oświadczenie, bez zgody małżonka, bez ubezpieczenia</strong> - cechy oferty podane przez
          bank. Przekreślenie oznacza, że oferta nie spełnia danego warunku.
        </li>
        <li>
          <strong>Przykład reprezentatywny</strong> - wymagany prawem opis kosztów kredytu przygotowany przez bank.
        </li>
      </ul>

      <h2>Czego ranking nie uwzględnia</h2>
      <p>
        Nie znamy Twojej sytuacji finansowej, więc nie możemy przewidzieć, jaką decyzję podejmie bank ani czy zaproponuje
        Ci inne warunki. Ostateczna oferta zależy od oceny Twojej zdolności kredytowej i historii w BIK. Więcej o tym w
        artykule <Link href="/blog/zdolnosc-kredytowa-jak-obliczyc">jak obliczyć zdolność kredytową</Link>.
      </p>
    </Legal>
  );
}
