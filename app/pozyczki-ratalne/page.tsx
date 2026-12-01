import type { Metadata } from "next";
import InstallmentList from "./list";
import { getInstallments } from "@/lib/sp-xml";
import { monthYear } from "@/lib/sp";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Pożyczki ratalne online - porównanie RRSO (${monthYear()})`,
    description:
      "Porównaj pozabankowe pożyczki na raty: kwota, liczba rat, RRSO i przykład reprezentatywny. Provident, Smartney, Wonga i inni. Bez rejestracji.",
    alternates: { canonical: "/pozyczki-ratalne" },
  };
}

export default async function Page() {
  const offers = (await getInstallments()).map((o) => ({ ...o, link: "" }));
  return (
    <main>
      <InstallmentList offers={offers} />
    </main>
  );
}
