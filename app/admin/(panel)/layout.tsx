import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { readContent } from "@/lib/store";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const content = await readContent();
  const unread = content.messages.filter((message) => !message.read).length;
  const links = [
    ["/admin", "Riepilogo"],
    ["/admin/avvisi", "Avvisi"],
    ["/admin/testi", "Testi"],
    ["/admin/regolamento", "Regolamento"],
    ["/admin/documenti", "Documenti"],
    ["/admin/media", "Foto e video"],
    ["/admin/messaggi", unread ? `Messaggi (${unread})` : "Messaggi"],
    ["/admin/posta", "Posta"],
    ["/admin/accesso", "Password"],
  ];
  return (
    <>
      <header className="admin-top">
        <div className="wrap">
          <strong>Gestione del sito</strong>
          <nav className="admin-nav" aria-label="Gestione">
            {links.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
            <Link href="/">Vedi il sito</Link>
            <form action={logout}>
              <button type="submit">Esci</button>
            </form>
          </nav>
        </div>
      </header>
      <main className="wrap admin-main">{children}</main>
    </>
  );
}
