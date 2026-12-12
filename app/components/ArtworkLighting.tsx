"use client";

import { useState } from "react";
import type { PublicArtwork } from "../lib/publicSalon";
import { ArtworkImage } from "./ArtworkTile";

const modes = ["Neutral", "Warm", "Starlight"] as const;
const labels = { Neutral: "Original image", Warm: "Warm light preview", Starlight: "Starlight preview" };

export default function ArtworkLighting({work}: {work: Pick<PublicArtwork, "imageUrl" | "title">}) {
  const [mode, setMode] = useState<(typeof modes)[number]>("Neutral");
  return <div>
    <figure className="salon-frame salon-detail-image" data-light={mode.toLowerCase()}>
      <ArtworkImage work={work} sizes="(max-width: 780px) 92vw, 660px" priority />
      {work.imageUrl && <figcaption aria-live="polite">{labels[mode]}</figcaption>}
    </figure>
    {work.imageUrl && <section className="salon-light-section" aria-label="Lighting preview">
      <div className="salon-light-label"><strong>View in different light</strong><span>Preview only</span></div>
      <div className="salon-light-controls" role="group" aria-label="Lighting mode">
        {modes.map(value => <button type="button" aria-pressed={value === mode} onClick={() => setMode(value)} key={value}>{value}</button>)}
      </div>
    </section>}
  </div>;
}
