"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import MusicButton from "./MusicButton";

const links = [["/","Home"],["/galleries","Works"],["/artist","Artist"]] as const;

export function SalonLinks({label, className, id, onNavigate}: {label:string; className?:string; id?:string; onNavigate?:()=>void}) {
  const path = usePathname() || "/";
  return <nav aria-label={label} className={className} id={id}>{links.map(([href,name]) =>
    <Link key={href} href={href} onClick={onNavigate} aria-current={(href === "/" ? path === "/" : path === href || path.startsWith(href+"/")) ? "page" : undefined}>{name}</Link>)}</nav>;
}

export default function Navbar() {
  const [show,setShow] = useState(false);
  const pathname = usePathname();
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => setShow(false), [pathname]);
  return <header className="salon-header" onKeyDown={event => {
    if (event.key === "Escape" && show) { setShow(false); button.current?.focus(); }
  }}>
    <Link href="/" className="salon-wordmark">August Gao <span>Art Salon</span></Link>
    <SalonLinks label="Main navigation" className="salon-wide-nav" />
    <div className="salon-header-actions">
      <MusicButton />
      <button ref={button} type="button" className="salon-icon-button salon-menu-toggle"
        aria-expanded={show} aria-controls="salon-mobile-menu" aria-label={show ? "Close menu" : "Open menu"} onClick={() => setShow(!show)}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <path d={show ? "m5 5 14 14M19 5 5 19" : "M3 7h18M3 12h18M3 17h18"}/>
        </svg>
      </button>
    </div>
    <div className="salon-mobile-menu" hidden={!show}>
      <SalonLinks label="Mobile navigation" id="salon-mobile-menu" onNavigate={() => setShow(false)} />
    </div>
  </header>;
}
