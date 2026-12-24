import type { MetadataRoute } from "next";
import { supabaseAdmin } from "@/lib/supabase/server";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://yelebe.vercel.app"
).replace(/\/+$/, "");

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date().toISOString();
  const db = supabaseAdmin();

  const sitemapEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/pricing`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/support`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  // Fetch published, unexpired experiences in batches.
  const pageSize = 1000;
  let offset = 0;

  while (true) {
    const { data, error } = await db
      .from("experiences")
      .select("slug")
      .eq("status", "published")
      .gt("expires_at", now)
      .order("slug", { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) {
      console.error("Sitemap experience query failed:", error);
      break;
    }

    if (!data || data.length === 0) {
      break;
    }

    for (const experience of data) {
      if (
        typeof experience.slug === "string" &&
        /^[A-Za-z0-9_-]{20,40}$/.test(experience.slug)
      ) {
        sitemapEntries.push({
          url: `${SITE_URL}/e/${experience.slug}`,
          changeFrequency: "monthly",
          priority: 0.6,
        });
      }
    }

    if (data.length < pageSize) {
      break;
    }

    offset += pageSize;
  }

  return sitemapEntries;
}
