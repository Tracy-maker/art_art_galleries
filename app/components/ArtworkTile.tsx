import Image from "next/image";
import Link from "next/link";
import type { PublicArtwork } from "../lib/publicSalon";
import { artworkAvailability, artworkFacts, artworkPath, artworkPrice } from "../lib/salonPresentation";

export function ArtworkImage({work, sizes, priority = false}: {
  work: Pick<PublicArtwork, "imageUrl" | "title">; sizes: string; priority?: boolean;
}) {
  return work.imageUrl
    ? <Image src={work.imageUrl} alt={work.title} fill sizes={sizes} priority={priority} />
    : <span className="salon-image-empty">Image not available</span>;
}
export function ArtworkStatus({work}: {work: Pick<PublicArtwork, "availability" | "priceAud">}) {
  const status = artworkAvailability(work.availability);
  const value = artworkPrice(work);
  return <div className="salon-status-row">
    <span className="salon-status" data-status={status}>{status}</span>
    {value && <span className="salon-price">{value}</span>}
  </div>;
}
export default function ArtworkTile({work}: {work: PublicArtwork}) {
  const facts = artworkFacts(work).slice(0, 2).map(({value}) => value);
  return <article className="salon-tile">
    <Link href={artworkPath(work.slug)} className="salon-tile-link">
      <div className="salon-frame"><ArtworkImage work={work} sizes="(max-width: 650px) 45vw, (max-width: 950px) 33vw, 25vw" /></div>
      <h3>{work.title}</h3>
    </Link>
    <p className="salon-tile-facts">{facts.join(" · ")}</p>
    <ArtworkStatus work={work} />
  </article>;
}
