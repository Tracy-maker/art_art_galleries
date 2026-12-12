"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import type { PublicArtwork } from "../lib/publicSalon";
import { artworkPath } from "../lib/salonPresentation";
import { ArtworkImage } from "./ArtworkTile";

export default function ArtworkInquiry({work}: {work: PublicArtwork}) {
  const [state,setState] = useState<"idle" | "submitting" | "sent">("idle");
  const [error,setError] = useState("");
  const inFlight = useRef(false);
  const artPath = artworkPath(work.slug);
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const data = new FormData(event.currentTarget);
    inFlight.current = true;
    setState("submitting"); setError("");
    try {
      const response = await fetch("/api/salon/inquiries", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          artworkId: work._id,
          name: String(data.get("name") ?? "").trim(),
          email: String(data.get("email") ?? "").trim(),
          message: String(data.get("message") ?? "").trim(),
          website: String(data.get("website") ?? ""),
        }),
      });
      if (response.status === 201 && (await response.json())?.ok === true) {
        setState("sent");
        window.requestAnimationFrame(() => document.querySelector<HTMLElement>("#inquiry-sent-title")?.focus());
        return;
      }
      setError(response.status === 429 ? "Too many attempts. Please wait a little and try again."
        : response.status === 404 ? "This painting is no longer accepting enquiries."
        : response.status === 503 ? "The artist’s inbox is temporarily unavailable. Your text is still here and hasn’t been sent."
        : "We couldn’t send your message. Your text is still here. Please try again later.");
    } catch {
      setError("We couldn’t send your message. Your text is still here. Please try again later.");
    } finally {
      inFlight.current = false;
    }
    setState("idle");
  }

  if (state === "sent") return <section className="salon-inquiry">
    <div className="salon-success-mark" aria-hidden="true">✓</div>
    <p className="salon-kicker">Painting enquiry</p>
    <h1 id="inquiry-sent-title" tabIndex={-1}>Message sent</h1>
    <p className="salon-muted">Your enquiry about <strong>{work.title}</strong> is in the artist’s inbox.</p>
    <div className="salon-actions">
      <Link className="salon-button salon-button-primary" href={artPath}>Return to artwork</Link>
      <Link href="/galleries" className="salon-text-link">Browse works →</Link>
    </div>
  </section>;
  return <section className="salon-inquiry">
    <Link href={artPath} className="salon-back">← Back to artwork</Link>
    <p className="salon-kicker">Painting enquiry</p>
    <h1>Ask about this painting</h1>
    <p className="salon-muted">Ask about the work, its availability or how to arrange a viewing.</p>
    <div className="salon-linked-art">
      <div className="salon-frame"><ArtworkImage work={work} sizes="56px" /></div>
      <div><p>Enquiry about</p><strong>{work.title}</strong></div>
    </div>
    <form onSubmit={send} className="salon-form" aria-busy={state === "submitting"}>
      <label>Your name<input name="name" required minLength={1} maxLength={100} autoComplete="name" /></label>
      <label>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <label>Your message<textarea name="message" required minLength={5} maxLength={2000} rows={5} /></label>
      <div hidden aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <p className="salon-muted">Your contact details and message are only used to respond to this enquiry. Do not include payment details.</p>
      {error && <p role="alert" className="salon-notice">{error}</p>}
      <button type="submit" className="salon-button salon-button-primary" disabled={state === "submitting"}>{state === "submitting" ? "Sending…" : "Send enquiry"}</button>
    </form>
  </section>;
}
