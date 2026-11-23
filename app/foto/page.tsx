import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { MediaBoard } from "@/components/MediaBoard";
import { mediaUrl } from "@/lib/files";
import { presentContent, readContent } from "@/lib/store";
import { readyMedia } from "@/lib/view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Foto e video" };

export default async function FotoPage() {
  const content = await presentContent(await readContent());
  const images = readyMedia(content, "image");
  const videos = readyMedia(content, "video");
  const poster = images.find((item) => item.hero) ?? images[0];

  return (
    <>
      <SiteHeader />
      <main>
        <section className="wrap page-title">
          <p className="kicker">Il territorio</p>
          <h1>Foto e video</h1>
          <p className="intro">
            Qui ci sono tutte le foto e i video del consorzio. Toccate una foto per vederla a schermo intero, poi passate alla successiva.
          </p>
          {images.length === 0 && videos.length === 0 ? <p>Non ci sono ancora foto o video.</p> : null}
        </section>
        <MediaBoard
          headed={false}
          photos={images.map((item) => ({
            src: mediaUrl(item),
            alt: item.alt,
            caption: item.caption,
          }))}
          videos={videos.map((item) => ({
            src: mediaUrl(item),
            caption: item.caption,
            poster: poster ? mediaUrl(poster) : undefined,
            type: item.file.endsWith(".webm") ? "video/webm" : "video/mp4",
          }))}
        />
      </main>
      <SiteFooter />
    </>
  );
}
