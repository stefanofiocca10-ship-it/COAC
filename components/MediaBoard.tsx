"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Photo = { src: string; alt: string; caption: string };
type Clip = { src: string; caption: string; poster?: string; type: string };

export function MediaBoard({
  photos,
  videos,
  headed = true,
  moreHref,
  moreLabel,
}: {
  photos: Photo[];
  videos: Clip[];
  headed?: boolean;
  moreHref?: string;
  moreLabel?: string;
}) {
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const clip = videos[current];
  const photo = open === null ? null : photos[open];

  function move(direction: number) {
    setOpen((index) => {
      if (index === null || photos.length < 2) return index;
      return (index + direction + photos.length) % photos.length;
    });
  }

  useEffect(() => {
    if (open === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, photos.length]);

  if (photos.length === 0 && videos.length === 0) return null;

  return (
    <section className="wrap media-board" id="galleria">
      {headed ? (
        <div className="section-head">
          <p className="kicker">Il territorio</p>
          <h2>Foto e video</h2>
          <p className="intro">
            Toccate una foto per vederla a schermo intero. Poi passate alla successiva.
          </p>
        </div>
      ) : null}
      {photos.length > 0 ? (
        <div className="album">
          {photos.map((item, index) => (
            <button key={item.src} type="button" onClick={() => setOpen(index)}>
              <img src={item.src} alt={item.alt} />
              {item.caption ? <span>{item.caption}</span> : null}
            </button>
          ))}
        </div>
      ) : null}
      {clip ? (
        <div className="reel">
          <video key={clip.src} controls preload="metadata" poster={clip.poster}>
            <source src={clip.src} type={clip.type} />
          </video>
          {videos.length > 1 ? (
            <div className="reel-picks" role="group" aria-label="Scegliete un video">
              {videos.map((item, index) => (
                <button
                  key={item.src}
                  type="button"
                  aria-pressed={index === current}
                  onClick={() => setCurrent(index)}
                >
                  {item.caption || `Video ${index + 1}`}
                </button>
              ))}
            </div>
          ) : clip.caption ? (
            <p className="caption">{clip.caption}</p>
          ) : null}
        </div>
      ) : null}
      {photo ? (
        <div className="viewer" role="dialog" aria-modal="true" aria-label="Foto ingrandita">
          <div className="viewer-top">
            <p>
              Foto {open! + 1} di {photos.length}
            </p>
            <button type="button" className="viewer-close" onClick={() => setOpen(null)}>
              Chiudi
            </button>
          </div>
          <div
            className="viewer-stage"
            onTouchStart={(event) => {
              const point = event.changedTouches[0];
              touch.current = { x: point.clientX, y: point.clientY };
            }}
            onTouchEnd={(event) => {
              const start = touch.current;
              touch.current = null;
              if (!start) return;
              const point = event.changedTouches[0];
              const dx = point.clientX - start.x;
              const dy = point.clientY - start.y;
              if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
              move(dx < 0 ? 1 : -1);
            }}
          >
            <img src={photo.src} alt={photo.alt} />
          </div>
          {photo.caption ? <p className="viewer-caption">{photo.caption}</p> : null}
          {photos.length > 1 ? (
            <div className="viewer-nav">
              <button type="button" onClick={() => move(-1)}>
                Precedente
              </button>
              <button type="button" onClick={() => move(1)}>
                Successiva
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      {moreHref && moreLabel ? (
        <p className="actions">
          <Link className="button dark" href={moreHref}>
            {moreLabel}
          </Link>
        </p>
      ) : null}
    </section>
  );
}
