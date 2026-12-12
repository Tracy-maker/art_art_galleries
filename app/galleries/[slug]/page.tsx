import { PortableText } from "@portabletext/react";
import type { PortableTextComponents } from "@portabletext/react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { urlFor } from "@/app/lib/sanityImageUrl";
import { getPublicArtwork } from "@/app/lib/publicSalon";
import { artworkAvailability, artworkFacts, artworkPath } from "@/app/lib/salonPresentation";
import { ArtworkStatus } from "@/app/components/ArtworkTile";
import ArtworkLighting from "@/app/components/ArtworkLighting";
import ArtworkMetrics from "@/app/components/ArtworkMetrics";

export default async function ArtworkDetailPage({params}: {params: Promise<{slug: string}>}) {
  let art: Awaited<ReturnType<typeof getPublicArtwork>>;
  try { art = await getPublicArtwork((await params).slug); }
  catch { return <section className="salon-page salon-lead"><h1>Artwork unavailable</h1>
    <p>The collection couldn’t load just now. Please try again shortly.</p><Link className="salon-text-link" href="/galleries">← Back to works</Link></section>; }
  if (!art) notFound();

  const work = art;
  const metrics = process.env.GAO_ANON_METRICS_ENABLED === "true" && process.env.GAO_STUDIO_ENABLED === "true";
  const inquiries = process.env.GAO_INQUIRIES_ENABLED === "true" && process.env.GAO_STUDIO_ENABLED === "true";
  const sold = artworkAvailability(work.availability) === "sold";
  const body: PortableTextComponents = {
    types: {
      image: ({value}) => value?.asset
        ? <figure className="salon-original-image"><Image src={urlFor(value).url()} alt={value.alt || work.title} width={900} height={900} sizes="(max-width: 780px) 92vw, 900px" /></figure>
        : null,
    },
  };

  return <article className="salon-page">
    {metrics && <ArtworkMetrics artworkId={work._id} />}
    <Link className="salon-back" href="/galleries">← Back to works</Link>
    <div className="salon-detail-grid">
      <ArtworkLighting work={{title: work.title, imageUrl: work.imageUrl}} />
      <div className="salon-detail-info">
        <p className="salon-kicker">Original oil painting</p>
        <h1>{work.title}</h1>
        <ArtworkStatus work={work} />
        <dl className="salon-facts">{artworkFacts(work).map(({label,value}) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {sold
          ? <div className="salon-notice"><p>This painting has been sold.</p><Link href="/galleries" className="salon-text-link">Explore other works →</Link></div>
          : inquiries && <><Link href={artworkPath(work.slug)+"/inquiry"} className="salon-button salon-button-primary">Ask about this painting ↗</Link>
            <p className="salon-inquiry-hint">Your message goes to the artist’s private inbox.</p></>}
      </div>
    </div>
    {(work.overview || work.content?.length) && <section className="salon-band salon-description">
      <h2>About the work</h2>
      {work.overview && <p>{work.overview}</p>}
      {!!work.content?.length && <div className="salon-original-copy"><PortableText value={work.content} components={body} /></div>}
    </section>}
    {metrics && <details className="salon-metrics-notice"><summary>About viewing statistics</summary><p>We count artwork views and viewing time in total. These counts don’t use cookies or visitor IDs.</p></details>}
  </article>;
}
