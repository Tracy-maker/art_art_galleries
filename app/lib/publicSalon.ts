import { client } from "./sanity";
import type { PortableTextBlock } from "@portabletext/types";

export type Availability = "available" | "reserved" | "sold";

export type PublicArtwork = {
  _id: string;
  slug: string;
  title: string;
  overview?: string;
  imageUrl: string | null;
  availability?: Availability | null;
  priceAud?: number | null;
  medium?: string | null;
  dimensions?: string | null;
  year?: string | number | null;
  featured?: boolean | null;
};

export type ArtworkDetail = PublicArtwork & {
  content?: PortableTextBlock[];
};

// Read only explicitly published artwork, even if the underlying dataset is public.
const published = `_type == "gallery" && defined(slug.current) && defined(title)
  && !(_id in path("drafts.**")) && !(_id in path("versions.**"))
  && coalesce(salonVisibility,"published") == "published"`;
const fields = `_id, title, overview, "slug": slug.current, "imageUrl": image.asset->url,
  availability, priceAud, medium, dimensions, year, featured`;
const publicClient = client.withConfig({useCdn: false});

export async function listPublicArtwork(): Promise<PublicArtwork[]> {
  const items = await publicClient.fetch<PublicArtwork[]>(`*[${published}] | order(_createdAt desc) {${fields}}`, {}, {cache: "no-store", timeout: 12000});
  return items.sort((a,b) => Number(b.featured === true) - Number(a.featured === true));
}

export async function getPublicArtwork(slug: string): Promise<ArtworkDetail | null> {
  if (!slug || slug.length > 180) return null;
  return publicClient.fetch(`*[${published} && slug.current == $slug][0] {${fields}, content}`, {slug}, {cache: "no-store", timeout: 12000});
}
