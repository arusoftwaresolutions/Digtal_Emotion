import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import SiteNavigation from "@/components/SiteNavigation";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://yelebe.vercel.app"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Yelebe — Personalized Digital Gifts in Ethiopia",
    template: "%s | Yelebe",
  },

  description:
    "Create personalized digital gifts, interactive mini-websites, romantic surprises, birthday wishes, friendship memories, apology messages and meaningful celebrations. Make a special experience and share it with one link.",

  applicationName: "Yelebe",

  keywords: [
    // Brand
    "Yelebe",
    "Yelebe Ethiopia",
    "የልቤ",

    // Main services
    "personalized digital gifts",
    "digital gifts Ethiopia",
    "online gifts Ethiopia",
    "Ethiopian digital gifts",
    "interactive digital gifts",
    "personalized mini websites",
    "interactive mini websites",
    "online surprise gifts",
    "personalized online surprises",
    "digital gift website",
    "shareable digital gifts",
    "personalized gift links",

    // Occasions
    "digital birthday gifts",
    "online birthday surprises",
    "interactive birthday wishes",
    "birthday website for someone special",
    "romantic digital gifts",
    "online gifts for girlfriend",
    "online gifts for boyfriend",
    "romantic online surprises",
    "personalized love messages",
    "digital anniversary gifts",
    "friendship appreciation gifts",
    "friendship memories",
    "creative apology messages",
    "digital congratulations gifts",
    "graduation congratulations gifts",
    "appreciation messages and gifts",
    "digital proposal ideas",
    "personalized memory gifts",
    "photo memory gifts",

    // Personal messages and relationships
    "how to express feelings through messages",
    "romantic messages for her",
    "sweet messages for someone special",
    "heartfelt messages for loved ones",
    "creative ways to surprise someone",
    "meaningful gifts for loved ones",
    "unique ways to say I love you",
    "personalized messages for special occasions",

    // Amharic
    "የፍቅር መልእክት",
    "ሴት ልጅን እንዴት ማነጋገር ይቻላል",
    "የፍቅር ስጦታ",
    "የልደት ስጦታ",
    "የፍቅር ቃላት",
    "የይቅርታ መልእክት",
    "የልዩ ቀን ስጦታ",
    "ዲጂታል ስጦታ",
    "የልደት መልእክት",
    "የእንኳን ደስ አለዎት መልእክት",
    "የጓደኝነት ስጦታ",
    "የምስጋና መልእክት",
    "የፍቅር ድንቅ ስጦታ",
    "የፎቶ ትዝታ ስጦታ",

    // Tigrinya
    "ናይ ፍቕሪ መልእኽቲ",
    "ከመይ ጌርካ ምስ ጓል ትዛረብ",
    "ናይ ፍቕሪ ህያብ",
    "ናይ ልደት ህያብ",
    "ናይ ይቕረታ መልእኽቲ",
    "ዲጂታላዊ ህያብ",
    "ናይ ልደት መልእኽቲ",
    "ናይ ዕርክነት ህያብ",
    "ናይ ምስጋና መልእኽቲ",
    "ናይ ፍቕሪ ቃላት",
    "ናይ ፍሉይ መዓልቲ ህያብ",
  ],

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
    url: "/",
    siteName: "Yelebe",
    title: "Yelebe — Personalized Digital Gifts in Ethiopia",
    description:
      "Turn your feelings into personalized digital gifts, interactive mini-websites and unforgettable surprises. Create one special link for someone who matters.",
    locale: "en_ET",
    alternateLocale: ["am_ET", "ti_ET"],
  },

  twitter: {
    card: "summary_large_image",
    title: "Yelebe — Personalized Digital Gifts",
    description:
      "Create interactive digital gifts, romantic surprises, birthday experiences and meaningful moments. One link. A whole lot of feeling.",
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
