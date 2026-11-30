import type { Metadata } from "next";
import Link from "next/link";
import Legal from "../legal";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Napisz do nas: pytania, uwagi do danych, współpraca.",
  alternates: { canonical: "/kontakt" },
};

export default function Page() {
  return (
    <Legal title="Kontakt" lead="Najszybciej skontaktujesz się z nami mailowo.">
      <p className="contact-mail">
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </p>
      <h2>W jakich sprawach pisać</h2>
      <ul>
        <li>zauważyłeś błąd w danych o ofercie albo w wyliczeniach,</li>
        <li>masz pytanie o działanie porównywarki,</li>
        <li>chcesz zaproponować współpracę,</li>
        <li>chcesz skorzystać z praw opisanych w <Link href="/polityka-prywatnosci">polityce prywatności</Link>.</li>
      </ul>
      <h2>Pytania o konkretny kredyt</h2>
      <p>
        Nie jesteśmy bankiem i nie mamy wglądu w Twoje wnioski ani umowy. W sprawie złożonego wniosku, decyzji kredytowej
        lub spłaty skontaktuj się bezpośrednio z bankiem.
      </p>
    </Legal>
  );
}
