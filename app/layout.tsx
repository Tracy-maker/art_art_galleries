import "./globals.css";
import "./public-salon.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import PublicSalonShell from "./components/PublicSalonShell";

export const metadata: Metadata = {
  metadataBase: new URL("https://art-art-galleries.vercel.app"),
  title: "August Gao · Art Salon",
  description: "Original oil paintings and the personal studio of Melbourne artist and educator August Gao.",
  openGraph: {title:"August Gao · Art Salon", type:"website", description:"Explore original oil paintings by August Gao."},
  icons: {icon:"/salon-mark.svg"},
};

export default function RootLayout({children}: {children: ReactNode}) {
  return <html lang="en"><body><PublicSalonShell>{children}</PublicSalonShell></body></html>;
}
