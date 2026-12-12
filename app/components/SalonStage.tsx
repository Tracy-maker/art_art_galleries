"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PublicArtwork } from "../lib/publicSalon";
import { artworkFacts, artworkPath } from "../lib/salonPresentation";
import { ArtworkImage } from "./ArtworkTile";

export default function SalonStage({works}: {works: PublicArtwork[]}) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = works.length;
  const artwork = works[index];

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    let frame = 0;
    function syncActive() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const box = element!.getBoundingClientRect();
        const middle = box.left + box.width / 2;
        const distances = Array.from(element!.children).map(slide => {
          const rect = slide.getBoundingClientRect();
          return Math.abs(rect.left + rect.width / 2 - middle);
        });
        if (distances.length) setIndex(distances.indexOf(Math.min(...distances)));
      });
    }
    element.addEventListener("scroll", syncActive, {passive: true});
    return () => {
      element.removeEventListener("scroll", syncActive);
      window.cancelAnimationFrame(frame);
    };
  }, [count]);

  function move(to: number) {
    const next = Math.max(0, Math.min(count - 1, to));
    const container = rail.current;
    const slide = container?.children[next];
    if (!container || !slide) return;
    const rect = slide.getBoundingClientRect();
    const box = container.getBoundingClientRect();
    container.scrollTo({left: container.scrollLeft + rect.left - box.left - (box.width - rect.width) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
    setIndex(next);
  }

  return <section className="salon-stage" aria-labelledby="salon-home-title">
    <div className="salon-lead salon-home-lead">
      <p className="salon-kicker">Original oil paintings · Melbourne</p>
      <h1 id="salon-home-title">August Gao Art Salon</h1>
      {count > 1 && <p className="salon-swipe-hint">Swipe to explore ↔</p>}
    </div>
    {artwork ? <>
      <div className="salon-rail" ref={rail} tabIndex={0} role="region" aria-label="Featured paintings"
        onKeyDown={event => {
          const key = event.key;
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
          event.preventDefault();
          move(key === "Home" ? 0 : key === "End" ? count - 1 : index + (key === "ArrowLeft" ? -1 : 1));
        }}>
        {works.map((work, i) => <div className="salon-slide salon-frame" key={work._id} aria-label={`${i + 1} of ${count}`}>
          <ArtworkImage work={work} sizes="(max-width: 640px) 85vw, 900px" priority={i === 0} />
        </div>)}
      </div>
      <div className="salon-stage-controls">
        {count > 1 && <div className="salon-carousel-nav">
          <button type="button" onClick={() => move(index - 1)} disabled={index === 0}>← Previous</button>
          <span aria-live="polite" className="salon-counter">{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
          <button type="button" onClick={() => move(index + 1)} disabled={index === count - 1}>Next →</button>
        </div>}
        <div className="salon-caption">
          <div><h2>{artwork.title}</h2><p>{artworkFacts(artwork).slice(0, 2).map(({value}) => value).join(" · ")}</p></div>
          <Link className="salon-text-link" href={artworkPath(artwork.slug)}>View artwork ↗</Link>
        </div>
      </div>
    </> : <p className="salon-muted">There are no paintings to display at the moment.</p>}
  </section>;
}
