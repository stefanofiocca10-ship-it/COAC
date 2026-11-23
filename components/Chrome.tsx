import Link from "next/link";
import { readContent } from "@/lib/store";
import { AlpineScene } from "./AlpineScene";
import { SiteNav } from "./SiteNav";

export async function SiteHeader() {
  const content = await readContent();
  return (
    <header className="site-header">
      <input id="nav" className="nav-toggle" type="checkbox" />
      <div className="bar">
        <Link className="brand" href="/">
          <span className="brand-name">{content.siteName}</span>
          <small>{content.siteFullName}</small>
        </Link>
        <label className="menu-btn" htmlFor="nav">
          <span className="open-label">Menu</span>
          <span className="close-label">Chiudi</span>
        </label>
      </div>
      <SiteNav />
      <AlpineScene variant="header" />
    </header>
  );
}

export async function SiteFooter() {
  const content = await readContent();
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <strong>{content.siteFullName}</strong>
          <p>{content.contacts.address}</p>
          {content.contacts.email ? (
            <p>
              <a href={`mailto:${content.contacts.email}`}>{content.contacts.email}</a>
            </p>
          ) : null}
          {content.contacts.phone ? <p>{content.contacts.phone}</p> : null}
        </div>
        <p className="tiny">
          <Link href="/admin">Area riservata</Link>
        </p>
        <p className="tiny footer-rights">
          © 2026 {content.siteFullName}. I diritti del sito sono aggiornati al 2026 dal consorzio.
        </p>
      </div>
    </footer>
  );
}

export function Ridge() {
  return <AlpineScene variant="ridge" />;
}
