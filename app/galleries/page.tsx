import type { Metadata } from "next";
import WorksBrowser from "../components/WorksBrowser";
import { listPublicArtwork } from "../lib/publicSalon";

export const metadata: Metadata = { title: "Works | August Gao Art Salon" };

export default async function Galleries() {
  let works: Awaited<ReturnType<typeof listPublicArtwork>> | null = null;
  try { works = await listPublicArtwork(); } catch { /* Present an honest unavailable state. */ }
  return <section className="salon-page" aria-labelledby="works-title">
    <header className="salon-lead">
      <p className="salon-kicker">The collection</p>
      <h1 id="works-title">Works</h1>
      <p>Original oil paintings. Open a work to see it in detail or ask the artist about it.</p>
    </header>
    {works ? <WorksBrowser works={works} /> : <p role="status" className="salon-notice">The collection couldn’t load just now. Please try again shortly.</p>}
  </section>;
}
