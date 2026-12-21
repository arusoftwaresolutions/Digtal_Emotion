import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import SiteNavigation from "@/components/SiteNavigation";

export const metadata: Metadata = {
  title: {
    default: "Yelebe — Make every moment mean more",
    template: "%s | Yelebe",
  },
  description:
    "Create beautiful, interactive experiences for the people who matter.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  openGraph: {
    title: "Yelebe",
    description: "Make every moment mean more.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteNavigation />
        {children}
      </body>
    </html>
  );
}
