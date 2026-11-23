import type { Notice } from "@/lib/types";
import { formatDate, paragraphs } from "@/lib/format";

export function NoticeCard({ notice }: { notice: Notice }) {
  return (
    <article className={notice.important ? "notice important" : "notice"}>
      {notice.important ? <p className="flag">Importante</p> : null}
      <p className="when">{formatDate(notice.date)}</p>
      <h3>{notice.title}</h3>
      <div className="prose">
        {paragraphs(notice.body).map((part) => (
          <p key={part}>{part}</p>
        ))}
      </div>
    </article>
  );
}

export function Saved({ on }: { on: boolean }) {
  if (!on) return null;
  return (
    <p className="banner" role="status">
      Modifiche salvate.
    </p>
  );
}
