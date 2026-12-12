import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { artistBiography, artistInstagram } from "../lib/artistBiography";

export const metadata: Metadata = { title: "Artist | August Gao Art Salon" };

export default function Artist() {
  return <article className="salon-page salon-artist-page">
    <header className="salon-lead">
      <p className="salon-kicker">Artist &amp; educator · Melbourne</p>
      <h1>August Gao</h1>
      <p>{artistBiography.en[0]}</p>
    </header>
    <div className="salon-artist-layout">
      <figure className="salon-frame salon-portrait-frame"><Image
        src="https://i.ibb.co/pLtDPwp/image.png" alt="Portrait of August Gao" fill sizes="(max-width: 720px) 95vw, 460px" /></figure>
      <section className="salon-artist-bio" aria-labelledby="bio-title">
        <h2 id="bio-title">Life through a painter’s eyes</h2>
        {artistBiography.en.slice(1).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        <dl className="salon-facts">
          <div><dt>Fine Art</dt><dd>Lu Xun Academy of Fine Arts, 2015</dd></div>
          <div><dt>Master of Fine Art</dt><dd>RMIT, 2021</dd></div>
        </dl>
        <div className="salon-actions">
          <Link href="/galleries" className="salon-button salon-button-primary">Explore the collection</Link>
          <a href={artistInstagram} className="salon-text-link" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
        </div>
      </section>
    </div>
  </article>;
}
