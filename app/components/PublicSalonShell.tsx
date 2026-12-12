"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Navbar, { SalonLinks } from "./NavBar";

export default function PublicSalonShell({children}: {children: ReactNode}) {
  const path = usePathname() || "/";
  if (path === "/studio" || path.startsWith("/studio/")) return <>{children}</>;
  return <div className="salon-site">
    <a href="#salon-main" className="salon-skip">Skip to main content</a>
    <Navbar />
    <main id="salon-main" tabIndex={-1}>{children}</main>
    <footer className="salon-footer">
      <SalonLinks label="Footer navigation" />
      <p>August Gao · Art Salon · Melbourne</p>
    </footer>
  </div>;
}
