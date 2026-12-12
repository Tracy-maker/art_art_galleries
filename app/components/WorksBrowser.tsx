"use client";

import { useState } from "react";
import type { Availability, PublicArtwork } from "../lib/publicSalon";
import { artworkAvailability } from "../lib/salonPresentation";
import ArtworkTile from "./ArtworkTile";

const filters: ("all" | Availability)[] = ["all", "available", "reserved", "sold"];

export default function WorksBrowser({works}: {works: PublicArtwork[]}) {
  const [filter,setFilter] = useState<(typeof filters)[number]>("all");
  const [search,setSearch] = useState("");
  const [sort,setSort] = useState("curated");
  const word = search.trim().toLocaleLowerCase();
  const results = works.filter(work => (filter === "all" || artworkAvailability(work.availability) === filter)
    && (!word || [work.title,work.overview,work.medium].some(value => value?.toLocaleLowerCase().includes(word))));
  if (sort === "title") results.sort((a,b) => a.title.localeCompare(b.title, "en"));
  return <>
    <div className="salon-filter" role="group" aria-label="Filter by availability">
      {filters.map(value => <button type="button" key={value} aria-pressed={value === filter} onClick={() => setFilter(value)}>{value}</button>)}
    </div>
    <label className="salon-search">Find a painting <input type="search" placeholder="Search by title or medium" value={search} onChange={event => setSearch(event.target.value)} /></label>
    <div className="salon-results"><p aria-live="polite">{results.length} {results.length === 1 ? "work" : "works"}</p>
      <label>Sort <select value={sort} onChange={event => setSort(event.target.value)}><option value="curated">Featured first</option><option value="title">Title A–Z</option></select></label></div>
    {results.length ? <div className="salon-grid">{results.map(work => <ArtworkTile key={work._id} work={work} />)}</div>
      : <p className="salon-notice">No paintings match. Try a different search or filter.</p>}
  </>;
}
