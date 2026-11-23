"use client";

import { upload } from "@vercel/blob/client";
import { useState } from "react";
import { registerDocument, registerMedia } from "@/app/admin/actions";

type Access = "private" | "public";

function redirecting(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
  );
}

export function RemoteMediaForm({ access }: { access: Access }) {
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<number | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    if (!(file instanceof File) || file.size === 0) {
      setError("Scegliete una foto o un video.");
      return;
    }
    setError("");
    setProgress(0);
    try {
      const blob = await upload(`coac/media/${file.name}`, file, {
        access,
        handleUploadUrl: "/api/blob-upload",
        multipart: file.size > 4 * 1024 * 1024,
        onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage)),
      });
      const next = new FormData();
      next.set("pathname", blob.pathname);
      next.set("url", blob.url);
      next.set("alt", String(data.get("alt") ?? ""));
      next.set("caption", String(data.get("caption") ?? ""));
      if (data.get("onHome")) next.set("onHome", "on");
      if (data.get("hero")) next.set("hero", "on");
      await registerMedia(next);
    } catch (reason) {
      if (redirecting(reason)) throw reason;
      setError(reason instanceof Error ? reason.message : "Caricamento non riuscito.");
      setProgress(null);
    }
  }

  return (
    <form onSubmit={onSubmit} className="compact-form two">
      <div className="field full">
        <label htmlFor="file">Foto (JPG, PNG) o video (MP4)</label>
        <input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" required />
      </div>
      <div className="field">
        <label htmlFor="alt">Descrizione, per chi non vede l’immagine</label>
        <input id="alt" name="alt" />
      </div>
      <div className="field">
        <label htmlFor="caption">Didascalia</label>
        <input id="caption" name="caption" />
      </div>
      <div className="checks full">
        <label className="check">
          <input type="checkbox" name="onHome" />
          Nel riquadro Foto e video
        </label>
        <label className="check">
          <input type="checkbox" name="hero" />
          Foto di apertura del sito
        </label>
      </div>
      {error ? <p className="banner bad full">{error}</p> : null}
      {progress !== null ? <p className="banner full">Caricamento in corso: {progress}%</p> : null}
      <div className="full">
        <button className="button dark" type="submit" disabled={progress !== null}>
          Carica
        </button>
      </div>
    </form>
  );
}

export function RemoteDocumentForm({ access }: { access: Access }) {
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<number | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    const title = String(data.get("title") ?? "").trim();
    if (title.length < 3) {
      setError("Il titolo è troppo corto.");
      return;
    }
    if (!(file instanceof File) || file.size === 0) {
      setError("Scegliete un PDF.");
      return;
    }
    setError("");
    setProgress(0);
    try {
      const blob = await upload(`coac/docs/${file.name}`, file, {
        access,
        handleUploadUrl: "/api/blob-upload",
        multipart: file.size > 4 * 1024 * 1024,
        onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage)),
      });
      const next = new FormData();
      next.set("pathname", blob.pathname);
      next.set("url", blob.url);
      next.set("title", title);
      next.set("description", String(data.get("description") ?? ""));
      next.set("category", String(data.get("category") ?? "modulo"));
      next.set("original", file.name);
      await registerDocument(next);
    } catch (reason) {
      if (redirecting(reason)) throw reason;
      setError(reason instanceof Error ? reason.message : "Caricamento non riuscito.");
      setProgress(null);
    }
  }

  return (
    <form onSubmit={onSubmit} className="compact-form">
      <div className="field">
        <label htmlFor="title">Titolo</label>
        <input id="title" name="title" required />
      </div>
      <div className="field">
        <label htmlFor="description">Breve spiegazione</label>
        <textarea id="description" name="description" className="short" />
      </div>
      <div className="field">
        <label htmlFor="category">Tipo</label>
        <select id="category" name="category" defaultValue="modulo">
          <option value="statuto">Statuto</option>
          <option value="regolamento">Regolamento</option>
          <option value="modulo">Modulo</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="file">File PDF</label>
        <input id="file" name="file" type="file" accept="application/pdf,.pdf" required />
      </div>
      {error ? <p className="banner bad">{error}</p> : null}
      {progress !== null ? <p className="banner">Caricamento in corso: {progress}%</p> : null}
      <button className="button dark" type="submit" disabled={progress !== null}>
        Carica
      </button>
    </form>
  );
}
