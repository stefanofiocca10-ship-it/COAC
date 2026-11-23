"use client";

import Link from "next/link";
import { useState } from "react";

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
  const clip = videos[current];

  if (photos.length === 0 && videos.length === 0) return null;

  return (
    <section className="wrap media-board" id="galleria">
      {headed ? (
        <div className="section-head">
          <p className="kicker">Il territorio</p>
          <h2>Foto e video</h2>
          <p className="intro">Una scelta delle immagini. Toccate una foto per vederla a schermo intero.</p>
        </div>
      ) : null}
      {photos.length > 0 ? (
        <div className="album">
          {photos.map((photo) => (
            <a key={photo.src} href={photo.src} title={photo.caption || photo.alt}>
              <img src={photo.src} alt={photo.alt} />
              {photo.caption ? <span>{photo.caption}</span> : null}
            </a>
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
