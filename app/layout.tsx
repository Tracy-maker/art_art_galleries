import "./globals.css";
import type { Metadata } from "next";

import Navbar from "./components/NavBar";
import { Provider } from "./components/Provider";
import Head from "next/head";



export const metadata: Metadata = {
  title: "Melbourne Art Gallery August Gao",
  description: "August Gao artist, sell art gallery",
  icons: { icon: "/salon-mark.svg" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content="August Gao artist, sell art gallery" />
        <meta property="og:title" content="Melbourne Art Gallery August Gao" />
        <meta property="og:description" content="August Gao artist, sell art gallery" />
        <meta property="og:url" content="https://art-art-galleries.vercel.app/" />
        <meta property="og:type" content="website" />
        <meta name="twitter:title" content="Melbourne Art Gallery August Gao" />
        <meta name="twitter:description" content="August Gao artist, sell art gallery" />
        <link rel="canonical" href="https://art-art-galleries.vercel.app/" />
        <link rel="icon" href="/salon-mark.svg" type="image/svg+xml" />
      </Head>
      <body
        suppressHydrationWarning={true}
        className="gallery-body"
      >
        <Provider>
          <Navbar />
          <main className="gallery-shell">
            {children}
          </main>
        </Provider>
      </body>
    </html>
  );
}
