import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicArtwork } from "@/app/lib/publicSalon";
import { artworkAvailability } from "@/app/lib/salonPresentation";
import ArtworkInquiry from "@/app/components/ArtworkInquiry";

export default async function ArtworkInquiryPage({params}: {params: Promise<{slug: string}>}) {
  if(process.env.GAO_INQUIRIES_ENABLED !== "true" || process.env.GAO_STUDIO_ENABLED !== "true")notFound();
  let work: Awaited<ReturnType<typeof getPublicArtwork>>;
  try { work = await getPublicArtwork((await params).slug); }
  catch { return <section className="salon-page salon-lead"><h1>Enquiry unavailable</h1>
    <p>We couldn’t load this artwork. Please try again shortly.</p><Link className="salon-text-link" href="/galleries">← Back to works</Link></section>; }
  if (!work || artworkAvailability(work.availability) === "sold") notFound();
  const {content: _content, ...summary} = work;
  return <div className="salon-page"><ArtworkInquiry work={summary} /></div>;
}
