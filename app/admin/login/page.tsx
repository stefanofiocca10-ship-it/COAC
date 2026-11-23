import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Accesso riservato", robots: { index: false, follow: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ errore?: string; aggiornato?: string }>;
}) {
  const session = await getSession();
  if (session) redirect("/admin");
  const query = await searchParams;
  return (
    <main className="login-screen">
      <form className="login-card" action="/api/login" method="post">
        <p className="kicker">C.O.A.C.</p>
        <h1 style={{ fontSize: "2.3rem" }}>Area riservata</h1>
        <p>Solo chi gestisce il sito può entrare.</p>
        {query.aggiornato ? (
          <p className="banner" role="status">
            Dati di accesso aggiornati. Entrate di nuovo.
          </p>
        ) : null}
        {query.errore === "limite" ? (
          <p className="banner bad" role="alert">
            Troppi tentativi. Riprovate tra qualche minuto.
          </p>
        ) : null}
        {query.errore === "1" ? (
          <p className="banner bad" role="alert">
            Nome utente o password non corretti.
          </p>
        ) : null}
        <div className="field">
          <label htmlFor="username">Nome utente</label>
          <input id="username" name="username" autoComplete="username" required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <button className="button dark" type="submit">
          Entra
        </button>
      </form>
    </main>
  );
}
