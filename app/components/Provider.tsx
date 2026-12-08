"use client";

import { ThemeProvider } from "next-themes";
import { ReactNode } from "react";

export function Provider({ children }: { children: ReactNode }) {
  return <ThemeProvider attribute="class" themes={["light","warm","dark"]} defaultTheme="light" enableColorScheme={false}>{children}</ThemeProvider>;
}
