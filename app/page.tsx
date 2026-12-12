import Link from "next/link";
import SalonStage from "./components/SalonStage";
import ArtworkTile from "./components/ArtworkTile";
import { listPublicArtwork } from "./lib/publicSalon";

export default async function Home() {
  let works: Awaited<ReturnType<typeof listPublicArtwork>> = [];
  let unavailable = false;
  try { works = await listPublicArtwork(); }
  catch { unavailable = true; }
  const shown = works.filter(work => work.imageUrl).slice(0, 5);
  return <div className="salon-page">
    {/* Seasonal copy is always sourced from the published collection. */}
    <SalonStage works={shown} />
    {unavailable && <p role="status" className="salon-notice">The collection couldn’t load just now. Please try again shortly.</p>}
    <section className="salon-band" aria-labelledby="more-heading">
      <p className="salon-kicker">The collection</p>
      <h2 id="more-heading">More from the salon</h2>
      {works.length > 1 && <div className="salon-grid salon-grid-preview">{works.slice(1, 4).map(work => <ArtworkTile key={work._id} work={work} />)}</div>}
      <Link href="/galleries" className="salon-text-link">Browse all works →</Link>
    </section>
    <section className="salon-band" id="artist" aria-label="Meet the artist">
      <span id="artist-story" />
      <p className="salon-kicker">Artist &amp; educator</p>
      <h2>August Gao</h2>
      <Link href="/artist" className="salon-text-link">Meet the artist →</Link>
    </section>
  </div>;
}
