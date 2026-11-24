import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { NoticeCard } from "@/components/Blocks";
import { readContent } from "@/lib/store";
import { publishedNotices } from "@/lib/view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Avvisi" };

export default async function AvvisiPage() {
  const content = await readContent();
  const notices = publishedNotices(content);
  return (
    <>
      <SiteHeader />
      <main className="wrap page-title">
        <p className="kicker">Comunicazioni</p>
        <h1>Avvisi</h1>
        <p className="intro">{content.noticesIntro}</p>
        {notices.length === 0 ? (
          <p>In questo momento non ci sono comunicazioni.</p>
        ) : (
          <div className="notices">
            {notices.map((notice) => (
              <NoticeCard key={notice.id} notice={notice} />
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
