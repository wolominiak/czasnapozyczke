# czasnapozyczke.pl

Porównywarka kredytów gotówkowych, konsolidacyjnych i hipotecznych. Użytkownik wybiera kwotę i okres, a strona pobiera wyliczenia z API produktowego System Partnerski Bankier.pl (`getdata?amount=...&period=...`) i układa oferty od najniższego całkowitego kosztu. Bez bazy danych, każda kombinacja kwota/okres jest cache'owana na godzinę.

## Zmienne środowiskowe (Vercel > Settings > Environment Variables)

| Zmienna | Opis |
| --- | --- |
| `SP_TOKEN_KREDYTY` | token API kredytów gotówkowych z panelu System Partnerski |
| `SP_TOKEN_KREDYTY_KONSOLIDACYJNE` | token API kredytów konsolidacyjnych |
| `SP_TOKEN_KREDYTY_HIPOTECZNE` | token API kredytów hipotecznych |
| `SP_LOGIN` | login wydawcy - linki do wniosków mają postać `https://LOGIN.produktyfinansowe.pl/e/lead/...` |
| `NEXT_PUBLIC_SITE_URL` | `https://czasnapozyczke.pl` |

## Struktura

- `lib/sp.ts` - pobieranie, normalizacja i sortowanie ofert (rata, RRSO, koszt, prowizja, warunki)
- `app/page.tsx` - strona główna z kalkulatorem (`?kwota=5000&okres=24&typ=gotowkowy&sort=rata&bezprowizji=1&oswiadczenie=1`)
- `app/pozyczka/[slug]` - strony SEO, np. `/pozyczka/5000-zl-na-24-miesiecy`
- `app/kredyt/[slug]` - podstrona oferty z ratą dla różnych okresów i przykładem reprezentatywnym
- `app/go/[slug]` - przekierowanie na link partnerski (wyłączone w robots.txt)
- `lib/mortgage.ts` - kredyty hipoteczne (kwota, okres w latach, wartość nieruchomości, wkład własny)
- `app/kredyt-hipoteczny` - kalkulator hipoteczny (`?kwota=400000&lata=30&wklad=20&stala=1&bezdodatkow=1&sort=marza`)
- `app/kredyt-hipoteczny/[slug]` - strony SEO, np. `/kredyt-hipoteczny/400000-zl-na-30-lat`
- `app/hipoteka/[slug]` - podstrona oferty hipotecznej, `app/go/hipoteka/[slug]` - przekierowanie

## Lokalnie

```
npm install
cp .env.example .env.local
npm run dev
```
