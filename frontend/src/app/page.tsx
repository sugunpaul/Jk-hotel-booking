import type { Metadata } from "next";

import { HomePage } from "@/components/HomePage";

export const metadata: Metadata = {
  title: "JK Residency | Comfortable stays in Chirala",
  description:
    "Find JK Residency on Vidya College Road, Hyerpet, Chirala. View verified hotel details and enquire about your stay.",
  openGraph: {
    title: "JK Residency | Comfortable stays in Chirala",
    description: "Find JK Residency on Vidya College Road, Hyerpet, Chirala.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function Page() {
  return <HomePage />;
}
