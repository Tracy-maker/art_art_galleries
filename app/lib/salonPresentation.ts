import type { Availability, PublicArtwork } from "./publicSalon";

export function artworkAvailability(value: unknown): Availability {
  return value === "sold" || value === "reserved" ? value : "available";
}

export function artworkPrice(work: Pick<PublicArtwork, "availability" | "priceAud">) {
  if (artworkAvailability(work.availability) === "sold") return null;
  const amount = typeof work.priceAud === "number" && Number.isFinite(work.priceAud) && work.priceAud >= 0 ? work.priceAud : 50;
  return `AUD ${new Intl.NumberFormat("en-AU", {minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2}).format(amount)}`;
}

export function artworkPath(slug: string) {
  return `/galleries/${encodeURIComponent(slug)}`;
}

export function artworkFacts(work: Pick<PublicArtwork, "medium" | "dimensions" | "year">) {
  return [
    {label: "Medium", value: work.medium?.trim() || "Oil painting"},
    {label: "Dimensions", value: work.dimensions?.trim() || ""},
    {label: "Year", value: work.year == null ? "" : String(work.year)},
  ].filter(({value}) => value);
}
