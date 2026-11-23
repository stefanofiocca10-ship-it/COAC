import Link from "next/link";
import { Ridge, SiteFooter, SiteHeader } from "@/components/Chrome";
import { NoticeCard } from "@/components/Blocks";
import { MediaBoard } from "@/components/MediaBoard";
import { paragraphs } from "@/lib/format";
import { mediaUrl } from "@/lib/files";
import { presentContent, readContent } from "@/lib/store";
import { publishedNotices, readyMedia } from "@/lib/view";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const content = await presentContent(await readContent());
  const notices = publishedNotices(content);
  const images = readyMedia(content, "image");
  const hero = images.find((item) => item.hero) ?? images[0];
  const gallery = images.filter((item) => item.onHome && item.id !== hero?.id);
  const videos = readyMedia(content, "video").filter((item) => item.onHome);

  return (
    <>
      <SiteHeader />
      <main id="contenuto">
        <section className="hero">
          {hero ? <img src={mediaUrl(hero)} alt={hero.alt} /> : null}
          <div className="hero-shade" />
          <div className="hero-copy">
            <p className="eyebrow hero-kicker">Cravegna · dal 1967</p>
            <h1>{content.siteFullName}</h1>
            <p className="lede">{content.tagline}</p>
          </div>
        </section>
        <section className="wrap lead">
          <div id="comunicazioni">
            <div className="section-head">
              <p className="kicker">Prima di salire</p>
              <h2>Comunicazioni</h2>
              <p className="intro">{content.noticesIntro}</p>
            </div>
            {notices.length === 0 ? (
              <p>In questo momento non ci sono comunicazioni.</p>
            ) : (
              <div className="notices">
                {notices.slice(0, 3).map((notice) => (
                  <NoticeCard key={notice.id} notice={notice} />
                ))}
              </div>
            )}
            <p className="actions">
              <Link className="button dark" href="/avvisi">
                Tutte le comunicazioni
              </Link>
            </p>
          </div>
          <div>
            <div className="section-head">
              <p className="kicker">Su di noi</p>
              <h2>{content.aboutTitle}</h2>
            </div>
            {paragraphs(content.about).map((part) => (
              <p key={part}>{part}</p>
            ))}
          </div>
        </section>

        <Ridge />
        <MediaBoard
          photos={gallery.map((item) => ({
            src: mediaUrl(item),
            alt: item.alt,
            caption: item.caption,
          }))}
          videos={videos.map((item) => ({
            src: mediaUrl(item),
            caption: item.caption,
            poster: hero ? mediaUrl(hero) : undefined,
            type: item.file.endsWith(".webm") ? "video/webm" : "video/mp4",
          }))}
          moreHref="/foto"
          moreLabel="Tutte le foto e i video"
        />

        <section className="wrap">
          <div className="tiles">
            <Link className="tile" href="/regolamento">
              <strong>Regolamento</strong>
              Le regole della strada, dell’acqua e della tessera, in parole chiare.
            </Link>
            <Link className="tile" href="/documenti">
              <strong>Documenti</strong>
              Statuto e moduli, da scaricare liberamente.
            </Link>
            <Link className="tile" href="/contatti">
              <strong>Contatti</strong>
              Indirizzo, email e un modulo per scrivere al consorzio.
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
