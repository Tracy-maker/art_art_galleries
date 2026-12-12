"use client";

import { useEffect } from "react";

type ArtworkEvent = {artworkId:string} & ({event:"view"} | {event:"engagement";seconds:number});
function report(body: ArtworkEvent) {
  void fetch("/api/salon/metrics", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    credentials: "omit",
    keepalive: true,
    body: JSON.stringify(body),
  }).catch(() => { /* Analytics never interrupts reading or navigation. */ });
}

export default function ArtworkMetrics({artworkId}: {artworkId:string}) {
  useEffect(() => {
    let activeAt: number | null = null;
    let elapsed = 0;
    let seen = false;
    let frozen = false;
    let deliveredSeconds = 0;
    function tick() {
      const now = performance.now();
      if (activeAt !== null) elapsed += Math.max(0, now - activeAt);
      const active = !frozen && document.visibilityState === "visible" && document.hasFocus();
      activeAt = active ? now : null;
      if (active && !seen) { seen = true; report({artworkId,event:"view"}); }
    }
    function flush() {
      const seconds = Math.min(300 - deliveredSeconds, Math.floor(elapsed / 1000));
      if (seconds > 0) {
        elapsed -= seconds * 1000;
        deliveredSeconds += seconds;
        report({artworkId,event:"engagement",seconds});
      }
    }
    function pageHidden(event: PageTransitionEvent) {
      frozen = true;
      tick();
      if (!event.persisted) flush();
    }
    function pageShown() { frozen = false; tick(); }
    const kickoff = window.setTimeout(tick,0);
    document.addEventListener("visibilitychange",tick);
    window.addEventListener("focus",tick);
    window.addEventListener("blur",tick);
    window.addEventListener("pagehide",pageHidden);
    window.addEventListener("pageshow",pageShown);
    return () => {
      window.clearTimeout(kickoff);
      document.removeEventListener("visibilitychange",tick);
      window.removeEventListener("focus",tick);
      window.removeEventListener("blur",tick);
      window.removeEventListener("pagehide",pageHidden);
      window.removeEventListener("pageshow",pageShown);
      if (seen) { frozen = true; tick(); flush(); }
    };
  },[artworkId]);
  return null;
}
