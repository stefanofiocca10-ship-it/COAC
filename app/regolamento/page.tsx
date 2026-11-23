import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { paragraphs } from "@/lib/format";
import { fileReady, mediaUrl } from "@/lib/files";
import { presentContent, readContent } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Regolamento" };

export default async function RegolamentoPage() {
  const content = await presentContent(await readContent());
  const pdf = content.documents.find((doc) => doc.category === "regolamento" && fileReady(doc));
  return (
    <>
      <SiteHeader />
      <main className="wrap page-title">
        <p className="kicker">Da sapere</p>
        <h1>Regolamento</h1>
        {paragraphs(content.rulesIntro).map((part) => (
          <p key={part} className="intro">
            {part}
          </p>
        ))}
        <div className="rules">
          {content.rules.map((rule, index) => (
            <article className="rule" key={rule.id}>
              <div className="rule-num">{String(index + 1).padStart(2, "0")}</div>
              <div>
                <h3>{rule.title}</h3>
                {paragraphs(rule.body).map((part) => (
                  <p key={part}>{part}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
        <p className="actions">
          {pdf ? (
            <a className="button dark" href={mediaUrl(pdf)} download>
              Scarica il regolamento in PDF
            </a>
          ) : null}
          <Link className="button dark" href="/documenti">
            Vai ai moduli
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
