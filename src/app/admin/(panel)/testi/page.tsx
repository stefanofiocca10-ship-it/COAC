import { Saved } from "@/components/Blocks";
import { readContent } from "@/lib/store";
import { saveTexts } from "../../actions";

export const dynamic = "force-dynamic";

export default async function AdminTesti({
  searchParams,
}: {
  searchParams: Promise<{ salvato?: string; errore?: string }>;
}) {
  const query = await searchParams;
  const content = await readContent();
  return (
    <>
      <h1>Testi</h1>
      <p className="intro">Per andare a capo e iniziare un nuovo paragrafo, lasciate una riga vuota.</p>
      <Saved on={query.salvato === "1"} />
      <form action={saveTexts}>
        <article className="admin-card">
          <h2>Nome</h2>
          <div className="row-2">
            <div className="field">
              <label htmlFor="siteName">Sigla</label>
              <input id="siteName" name="siteName" defaultValue={content.siteName} required />
            </div>
            <div className="field">
              <label htmlFor="siteFullName">Nome completo</label>
              <input id="siteFullName" name="siteFullName" defaultValue={content.siteFullName} required />
            </div>
          </div>
          <div className="field">
            <label htmlFor="tagline">Frase sotto il nome, nella pagina iniziale</label>
            <textarea id="tagline" name="tagline" defaultValue={content.tagline} style={{ minHeight: "6rem" }} />
          </div>
        </article>
        <article className="admin-card">
          <h2>Su di noi, in home</h2>
          <div className="field">
            <label htmlFor="aboutTitle">Titolo</label>
            <input id="aboutTitle" name="aboutTitle" defaultValue={content.aboutTitle} />
          </div>
          <div className="field">
            <label htmlFor="about">Testo</label>
            <textarea id="about" name="about" defaultValue={content.about} style={{ minHeight: "16rem" }} />
          </div>
        </article>
        <article className="admin-card">
          <h2>Pagine</h2>
          <div className="field">
            <label htmlFor="noticesIntro">Introduzione degli avvisi</label>
            <textarea id="noticesIntro" name="noticesIntro" defaultValue={content.noticesIntro} style={{ minHeight: "6rem" }} />
          </div>
          <div className="field">
            <label htmlFor="documentsIntro">Introduzione dei documenti</label>
            <textarea id="documentsIntro" name="documentsIntro" defaultValue={content.documentsIntro} style={{ minHeight: "6rem" }} />
          </div>
        </article>
        <article className="admin-card">
          <h2>Contatti</h2>
          <div className="field">
            <label htmlFor="address">Indirizzo</label>
            <input id="address" name="address" defaultValue={content.contacts.address} />
          </div>
          <div className="row-2">
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" defaultValue={content.contacts.email} />
            </div>
            <div className="field">
              <label htmlFor="phone">Telefono</label>
              <input id="phone" name="phone" defaultValue={content.contacts.phone} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="hours">Orari o altre note</label>
            <input id="hours" name="hours" defaultValue={content.contacts.hours} />
          </div>
        </article>
        <article className="admin-card">
          <h2>Donazioni</h2>
          <div className="field">
            <label htmlFor="donationTitle">Titolo</label>
            <input id="donationTitle" name="donationTitle" defaultValue={content.donationTitle} />
          </div>
          <div className="field">
            <label htmlFor="donationText">Testo</label>
            <textarea id="donationText" name="donationText" defaultValue={content.donationText} />
          </div>
        </article>
        <button className="button dark" type="submit">
          Salva i testi
        </button>
      </form>
    </>
  );
}
