import Link from "next/link";
import { readContent } from "@/lib/store";
import { AlpineScene } from "./AlpineScene";

const links = [
  ["/", "Home"],
  ["/avvisi", "Avvisi"],
  ["/foto", "Foto e video"],
  ["/regolamento", "Regolamento"],
  ["/documenti", "Documenti"],
  ["/donazioni", "Donazioni"],
  ["/contatti", "Contatti"],
];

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
      <nav className="nav" aria-label="Pagine del sito">
        <div className="nav-sheet">
          {links.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
          <Link className="nav-admin" href="/admin">
            Area riservata
          </Link>
        </div>
      </nav>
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
      </div>
    </footer>
  );
}

export function Ridge() {
  return <AlpineScene variant="ridge" />;
}
