import { Saved } from "@/components/Blocks";
import { RemoteDocumentForm } from "@/components/RemoteUpload";
import { fileReady, mediaUrl } from "@/lib/files";
import { blobAccess, blobEnabled } from "@/lib/remote";
import { readContent } from "@/lib/store";
import { addDocument, deleteDocument } from "../../actions";

export const dynamic = "force-dynamic";

export default async function AdminDocumenti({
  searchParams,
}: {
  searchParams: Promise<{ salvato?: string; errore?: string }>;
}) {
  const query = await searchParams;
  const content = await readContent();
  const remote = blobEnabled();
  return (
    <>
      <h1>Documenti</h1>
      <p className="intro">Caricate PDF dello statuto, del regolamento e dei moduli. Chi visita il sito li scarica senza registrarsi.</p>
      <Saved on={query.salvato === "1"} />
      {query.errore ? <p className="banner bad">{query.errore}</p> : null}
      <div className="admin-split">
      <article className="admin-card">
        <h2>Carica un PDF</h2>
        {remote ? (
          <RemoteDocumentForm access={blobAccess()} />
        ) : (
        <form action={addDocument} className="compact-form">
          <div className="field">
            <label htmlFor="title">Titolo</label>
            <input id="title" name="title" required />
          </div>
          <div className="field">
            <label htmlFor="description">Breve spiegazione</label>
            <textarea id="description" name="description" className="short" />
          </div>
          <div className="field">
            <label htmlFor="category">Tipo</label>
            <select id="category" name="category" defaultValue="modulo">
              <option value="statuto">Statuto</option>
              <option value="regolamento">Regolamento</option>
              <option value="modulo">Modulo</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="file">File PDF</label>
            <input id="file" name="file" type="file" accept="application/pdf,.pdf" required />
          </div>
          <button className="button dark" type="submit">
            Carica
          </button>
        </form>
        )}
      </article>
      <div className="doc-rows">
        {content.documents.map((doc) => (
          <article className="admin-card doc-row" key={doc.id}>
            <div>
              <h2>{doc.title}</h2>
              <p className="muted">
                {doc.category === "statuto" ? "Statuto" : doc.category === "regolamento" ? "Regolamento" : "Modulo"}
                {doc.description ? ` · ${doc.description}` : ""}
              </p>
              {fileReady(doc) ? (
                <a href={mediaUrl(doc)} target="_blank" rel="noreferrer">
                  Apri il PDF
                </a>
              ) : null}
            </div>
            <form action={deleteDocument} className="doc-delete">
              <input type="hidden" name="id" value={doc.id} />
              <label className="check">
                <input type="checkbox" name="confirm" />
                Confermo
              </label>
              <button className="button danger" type="submit">
                Elimina
              </button>
            </form>
          </article>
        ))}
      </div>
      </div>
    </>
  );
}
