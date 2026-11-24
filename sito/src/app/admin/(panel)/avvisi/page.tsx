import { Saved } from "@/components/Blocks";
import { todayISO } from "@/lib/format";
import { readContent } from "@/lib/store";
import { createNotice, deleteNotice, updateNotice } from "../../actions";

export const dynamic = "force-dynamic";

export default async function AdminAvvisi({
  searchParams,
}: {
  searchParams: Promise<{ salvato?: string; errore?: string }>;
}) {
  const query = await searchParams;
  const content = await readContent();
  return (
    <>
      <h1>Avvisi</h1>
      <p className="intro">Le comunicazioni in evidenza compaiono per prime, con il riquadro scuro.</p>
      <Saved on={query.salvato === "1"} />
      {query.errore ? <p className="banner bad">{query.errore}</p> : null}

      <article className="admin-card">
        <h2>Nuova comunicazione</h2>
        <form action={createNotice}>
          <div className="field">
            <label htmlFor="title">Titolo</label>
            <input id="title" name="title" required maxLength={160} />
          </div>
          <div className="field">
            <label htmlFor="body">Testo</label>
            <textarea id="body" name="body" required maxLength={8000} />
          </div>
          <div className="field">
            <label htmlFor="date">Data</label>
            <input id="date" name="date" type="date" required defaultValue={todayISO()} />
          </div>
          <label className="check">
            <input type="checkbox" name="important" />
            In evidenza
          </label>
          <label className="check">
            <input type="checkbox" name="visible" defaultChecked />
            Visibile sul sito
          </label>
          <button className="button dark" type="submit">
            Pubblica
          </button>
        </form>
      </article>

      <div className="admin-list" style={{ marginTop: "1rem" }}>
        {content.notices.map((notice) => (
          <article className="admin-card" key={notice.id}>
            <form action={updateNotice}>
              <input type="hidden" name="id" value={notice.id} />
              <div className="field">
                <label htmlFor={`title-${notice.id}`}>Titolo</label>
                <input id={`title-${notice.id}`} name="title" required defaultValue={notice.title} />
              </div>
              <div className="field">
                <label htmlFor={`body-${notice.id}`}>Testo</label>
                <textarea id={`body-${notice.id}`} name="body" required defaultValue={notice.body} />
              </div>
              <div className="field">
                <label htmlFor={`date-${notice.id}`}>Data</label>
                <input id={`date-${notice.id}`} name="date" type="date" required defaultValue={notice.date} />
              </div>
              <label className="check">
                <input type="checkbox" name="important" defaultChecked={notice.important} />
                In evidenza
              </label>
              <label className="check">
                <input type="checkbox" name="visible" defaultChecked={notice.visible} />
                Visibile sul sito
              </label>
              <button className="button dark" type="submit">
                Salva
              </button>
            </form>
            <form action={deleteNotice}>
              <input type="hidden" name="id" value={notice.id} />
              <label className="check">
                <input type="checkbox" name="confirm" />
                Confermo di voler eliminare
              </label>
              <button className="button danger" type="submit">
                Elimina
              </button>
            </form>
          </article>
        ))}
      </div>
    </>
  );
}
