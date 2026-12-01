// ComperiaLead API: https://www.comperialead.pl/apicl/ (POST, form-urlencoded)
// Klucz jest przypisany do domeny, dlatego zawsze wysyłamy host czasnapozyczke.pl
const CL_URL = "https://www.comperialead.pl/apicl/";

export async function comperiaRaw(params: Record<string, string>, revalidate = 3600): Promise<{ status: number; text: string }> {
  const key = process.env.COMPERIA_API_KEY;
  if (!key) return { status: 0, text: "Brak COMPERIA_API_KEY" };
  const body = new URLSearchParams({
    format: "json",
    ...params,
    api: key,
    host: process.env.COMPERIA_HOST || "czasnapozyczke.pl",
  });
  try {
    const res = await fetch(CL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "Mozilla/5.0 (compatible; czasnapozyczke.pl)",
      },
      body,
      next: { revalidate },
    });
    return { status: res.status, text: await res.text() };
  } catch (e) {
    return { status: -1, text: String(e) };
  }
}
