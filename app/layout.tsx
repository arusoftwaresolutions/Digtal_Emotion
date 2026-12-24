import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import SiteNavigation from "@/components/SiteNavigation";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://yelebe.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Yelebe — Personalized Digital Gifts & Interactive Surprises",
    template: "%s | Yelebe",
  },
  keywords: [
    // Brand
    "Yelebe",
    "የልቤ",

    // Online relationships and conversations
    "how to chat with a girl online",
    "how to start a conversation with a girl",
    "how to talk to someone you like online",
    "how to impress a girl online",
    "what to say to your crush",
    "how to express feelings through messages",
    "romantic messages for her",
    "sweet messages for someone special",

    // Digital gifts and surprises
    "personalized digital gifts",
    "online gifts for girlfriend",
    "romantic online surprises",
    "digital birthday gifts",
    "interactive birthday wishes",
    "online anniversary surprises",
    "personalized love messages",
    "creative apology messages",
    "friendship appreciation messages",
    "online gifts Ethiopia",
    "Ethiopian digital gifts",

    // Amharic
    "የፍቅር መልእክት",
    "ሴት ልጅን እንዴት ማነጋገር ይቻላል",
    "የፍቅር ስጦታ",
    "የልደት ስጦታ",
    "የፍቅር ቃላት",
    "የይቅርታ መልእክት",
    "የልዩ ቀን ስጦታ",

    // Tigrinya
    "ናይ ፍቕሪ መልእኽቲ",
    "ከመይ ጌርካ ምስ ጓል ትዛረብ",
    "ናይ ፍቕሪ ህያብ",
    "ናይ ልደት ህያብ",
    "ናይ ይቕረታ መልእኽቲ",
  ],
  description:
    "Create personalized digital gifts, romantic surprises, birthday websites, friendship memories, heartfelt apologies and interactive experiences. Share one special link and make someone feel unforgettable.",

  applicationName: "Yelebe",

  alternates: {
    canonical: "/",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Yelebe",
    title: "Yelebe — Make Every Moment Mean More",
    description:
      "Create beautiful personalized digital gifts, romantic surprises, birthday experiences and interactive mini-websites for the people who matter.",
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    title: "Yelebe — Make Every Moment Mean More",
    description:
      "Turn your feelings into beautiful interactive digital experiences. Create a special link for someone who matters.",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Yelebe",
      alternateName: "የልቤ",
      url: siteUrl,
      description:
        "Yelebe creates personalized interactive digital gifts and emotional experiences for special occasions.",
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "Yelebe",
      alternateName: "የልቤ",
      url: siteUrl,
      description:
        "Create personalized digital gifts, birthday surprises, love experiences, friendship memories and meaningful messages.",
      publisher: {
        "@id": `${siteUrl}/#organization`,
      },
      inLanguage: ["en", "am", "ti"],
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />

        <SiteNavigation />
        {children}
      </body>
    </html>
  );
}
