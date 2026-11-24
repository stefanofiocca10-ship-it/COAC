"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/", "Home"],
  ["/avvisi", "Avvisi"],
  ["/foto", "Foto e video"],
  ["/regolamento", "Regolamento"],
  ["/documenti", "Documenti"],
  ["/donazioni", "Donazioni"],
  ["/contatti", "Contatti"],
];

export function SiteNav() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Pagine del sito">
      <div className="nav-sheet">
        {links.map(([href, label]) => {
          const current = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link key={href} href={href} aria-current={current ? "page" : undefined}>
              {label}
            </Link>
          );
        })}
        <Link className="nav-admin" href="/admin">
          Area riservata
        </Link>
      </div>
    </nav>
  );
}
