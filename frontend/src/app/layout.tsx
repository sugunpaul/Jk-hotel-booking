import type { Metadata } from "next";
import type { ReactNode } from "react";

import { MobileContactBar } from "@/components/MobileContactBar";
import "../styles.css";

// Pages set their own title and description; these are the fallbacks (e.g. for the 404 page).
// Never add og:image or twitter:image here: every page without its own would inherit it.
export const metadata: Metadata = {
  title: "JK Residency",
  description: "JK Residency, Vidya College Road, Hyerpet, Chirala.",
  openGraph: { type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <MobileContactBar />
      </body>
    </html>
  );
}
