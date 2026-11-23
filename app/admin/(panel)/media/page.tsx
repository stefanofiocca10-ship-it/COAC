import { Saved } from "@/components/Blocks";
import { RemoteMediaForm } from "@/components/RemoteUpload";
import { fileReady, mediaUrl } from "@/lib/files";
import { blobAccess, blobEnabled } from "@/lib/remote";
import { presentContent, readContent } from "@/lib/store";
import { addMedia, deleteMedia, moveMedia, updateMedia } from "../../actions";

export const dynamic = "force-dynamic";

export default async function AdminMedia({
  searchParams,
}: {
  searchParams: Promise<{ salvato?: string; errore?: string }>;
}) {
  const query = await searchParams;
  const content = await presentContent(await readContent());
  const remote = blobEnabled();
  return (
    <>
      <h1>Foto e video</h1>
      <p className="intro">
        «Foto di apertura» è l’immagine grande in cima al sito. «Nel riquadro» mette foto e video nel gruppo sotto la storia.
      </p>
      <Saved on={query.salvato === "1"} />
      {query.errore ? <p className="banner bad">{query.errore}</p> : null}

      <article className="admin-card">
        <h2>Carica</h2>
        {remote ? (
          <RemoteMediaForm access={blobAccess()} />
        ) : (
        <form action={addMedia} className="compact-form two">
          <div className="field full">
            <label htmlFor="file">Foto (JPG, PNG) o video (MP4)</label>
            <input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" required />
          </div>
          <div className="field">
            <label htmlFor="alt">Descrizione, per chi non vede l’immagine</label>
            <input id="alt" name="alt" />
          </div>
          <div className="field">
            <label htmlFor="caption">Didascalia</label>
            <input id="caption" name="caption" />
          </div>
          <div className="checks full">
            <label className="check">
              <input type="checkbox" name="onHome" />
              Nel riquadro Foto e video
            </label>
            <label className="check">
              <input type="checkbox" name="hero" />
              Foto di apertura del sito
            </label>
          </div>
          <div className="full">
            <button className="button dark" type="submit">
              Carica
            </button>
          </div>
        </form>
        )}
      </article>

      <div className="media-admin" style={{ marginTop: "1rem" }}>
        {content.media.map((item, index) => (
          <article className="admin-card media-card" key={item.id}>
            <div className="media-thumb">
              {fileReady(item) ? (
                item.kind === "video" ? (
                  <video controls preload="metadata" src={mediaUrl(item)} />
                ) : (
                  <img src={mediaUrl(item)} alt="" />
                )
              ) : (
                <p className="banner bad">File non ancora pronto: {item.file}</p>
              )}
              {item.hero ? <span className="media-badge">Apertura</span> : null}
              {item.kind === "video" ? <span className="media-badge video">Video</span> : null}
            </div>
            <form action={updateMedia}>
              <input type="hidden" name="id" value={item.id} />
              <div className="field">
                <label htmlFor={`alt-${item.id}`}>Descrizione</label>
                <input id={`alt-${item.id}`} name="alt" defaultValue={item.alt} />
              </div>
              <div className="field">
                <label htmlFor={`caption-${item.id}`}>Didascalia</label>
                <input id={`caption-${item.id}`} name="caption" defaultValue={item.caption} />
              </div>
              <div className="checks">
                <label className="check">
                  <input type="checkbox" name="onHome" defaultChecked={item.onHome} />
                  Nel riquadro
                </label>
                {item.kind === "image" ? (
                  <label className="check">
                    <input type="checkbox" name="hero" defaultChecked={item.hero} />
                    Apertura
                  </label>
                ) : null}
              </div>
              <button className="button dark" type="submit">
                Salva
              </button>
            </form>
            <div className="media-tools">
              <form action={moveMedia}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="direction" value="up" />
                <button className="button-quiet" type="submit" disabled={index === 0}>
                  Su
                </button>
              </form>
              <form action={moveMedia}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="direction" value="down" />
                <button className="button-quiet" type="submit" disabled={index === content.media.length - 1}>
                  Giù
                </button>
              </form>
              <details className="media-drop">
                <summary>Elimina</summary>
                <form action={deleteMedia}>
                  <input type="hidden" name="id" value={item.id} />
                  <label className="check">
                    <input type="checkbox" name="confirm" />
                    Confermo
                  </label>
                  <button className="button danger" type="submit">
                    Elimina
                  </button>
                </form>
              </details>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
