import { ensureAdmin } from "@/lib/auth";
import { changeAccess } from "../../actions";

export const dynamic = "force-dynamic";

export default async function AdminAccesso({
  searchParams,
}: {
  searchParams: Promise<{ errore?: string }>;
}) {
  const query = await searchParams;
  const admin = await ensureAdmin();
  return (
    <>
      <h1>Password</h1>
      <p className="intro">
        Dopo il salvataggio si esce e bisogna entrare di nuovo. La password nuova ha almeno 10 caratteri, con lettere e numeri.
      </p>
      {query.errore ? <p className="banner bad">{query.errore}</p> : null}
      <form action={changeAccess} className="admin-card">
        <div className="field">
          <label htmlFor="username">Nome utente</label>
          <input id="username" name="username" defaultValue={admin.username} required autoComplete="username" />
        </div>
        <div className="field">
          <label htmlFor="current">Password attuale</label>
          <input id="current" name="current" type="password" required autoComplete="current-password" />
        </div>
        <div className="field">
          <label htmlFor="password">Nuova password, se volete cambiarla</label>
          <input id="password" name="password" type="password" autoComplete="new-password" />
        </div>
        <div className="field">
          <label htmlFor="confirm">Ripetete la nuova password</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" />
        </div>
        <button className="button dark" type="submit">
          Salva e esci
        </button>
      </form>
    </>
  );
}
