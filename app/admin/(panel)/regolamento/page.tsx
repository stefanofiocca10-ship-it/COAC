import { Saved } from "@/components/Blocks";
import { readContent } from "@/lib/store";
import { deleteRule, moveRule, saveRule, saveRulesIntro } from "../../actions";

export const dynamic = "force-dynamic";

export default async function AdminRegolamento({
  searchParams,
}: {
  searchParams: Promise<{ salvato?: string; errore?: string }>;
}) {
  const query = await searchParams;
  const content = await readContent();
  return (
    <>
      <h1>Regolamento</h1>
      <p className="intro">Ogni punto è un riquadro nella pagina pubblica. L’ordine si cambia con le frecce.</p>
      <Saved on={query.salvato === "1"} />
      {query.errore ? <p className="banner bad">{query.errore}</p> : null}

      <article className="admin-card">
        <h2>Introduzione</h2>
        <form action={saveRulesIntro}>
          <div className="field">
            <label htmlFor="rulesIntro">Testo prima delle regole</label>
            <textarea id="rulesIntro" name="rulesIntro" defaultValue={content.rulesIntro} />
          </div>
          <button className="button dark" type="submit">
            Salva introduzione
          </button>
        </form>
      </article>

      <div className="admin-list" style={{ marginTop: "1rem" }}>
        {content.rules.map((rule, index) => (
          <article className="admin-card" key={rule.id}>
            <p className="kicker">Punto {index + 1}</p>
            <form action={saveRule}>
              <input type="hidden" name="id" value={rule.id} />
              <div className="field">
                <label htmlFor={`title-${rule.id}`}>Titolo</label>
                <input id={`title-${rule.id}`} name="title" defaultValue={rule.title} required />
              </div>
              <div className="field">
                <label htmlFor={`body-${rule.id}`}>Testo</label>
                <textarea id={`body-${rule.id}`} name="body" defaultValue={rule.body} required />
              </div>
              <button className="button dark" type="submit">
                Salva
              </button>
            </form>
            <div className="actions">
              <form action={moveRule}>
                <input type="hidden" name="id" value={rule.id} />
                <input type="hidden" name="direction" value="up" />
                <button className="button-quiet" type="submit">
                  Sposta su
                </button>
              </form>
              <form action={moveRule}>
                <input type="hidden" name="id" value={rule.id} />
                <input type="hidden" name="direction" value="down" />
                <button className="button-quiet" type="submit">
                  Sposta giù
                </button>
              </form>
            </div>
            <form action={deleteRule}>
              <input type="hidden" name="id" value={rule.id} />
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

      <article className="admin-card" style={{ marginTop: "1rem" }}>
        <h2>Nuova regola</h2>
        <form action={saveRule}>
          <div className="field">
            <label htmlFor="new-title">Titolo</label>
            <input id="new-title" name="title" required />
          </div>
          <div className="field">
            <label htmlFor="new-body">Testo</label>
            <textarea id="new-body" name="body" required />
          </div>
          <button className="button dark" type="submit">
            Aggiungi
          </button>
        </form>
      </article>
    </>
  );
}
