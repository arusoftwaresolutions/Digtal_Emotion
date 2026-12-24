import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { supabaseAdmin } from "@/lib/supabase/server";
import RecipientExperience from "@/components/RecipientExperience";
import type { ComponentProps } from "react";
export const dynamic = "force-dynamic";

const BUCKET = "experience-media";
const SIGNED_URL_LIFETIME = 60 * 60;

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://yelebe.vercel.app";

type Language = "en" | "am" | "ti";

const SEO_TEXT: Record<
  Language,
  Record<string, { title: string; description: string }>
> = {
  en: {
    birthday: {
      title: "Personalized Birthday Gifts and Surprises",
      description:
        "Create a beautiful personalized birthday gift and interactive birthday surprise for someone special.",
    },
    love: {
      title: "Romantic Digital Gifts and Love Messages",
      description:
        "Create a romantic digital gift, heartfelt love message, and special surprise for someone you love.",
    },
    friendship: {
      title: "Friendship Gifts and Special Memories",
      description:
        "Celebrate friendship with a personalized digital gift, meaningful messages, and shared memories.",
    },
    apology: {
      title: "Heartfelt Apology Messages and Gifts",
      description:
        "Create a thoughtful apology message and personalized digital experience to express how you feel.",
    },
    congratulations: {
      title: "Personalized Congratulations Gifts",
      description:
        "Celebrate someone's achievement with a personalized congratulations gift and interactive surprise.",
    },
    graduation: {
      title: "Graduation Gifts and Congratulations",
      description:
        "Celebrate graduation with a meaningful digital gift, personal message, and memorable surprise.",
    },
    appreciation: {
      title: "Appreciation Gifts and Thank You Messages",
      description:
        "Show someone how much they mean to you with a personalized appreciation gift and heartfelt message.",
    },
    proposal: {
      title: "Romantic Digital Marriage Proposals",
      description:
        "Create a personal and memorable digital proposal with romantic messages and interactive surprises.",
    },
    memory: {
      title: "Digital Memory Gifts and Shared Moments",
      description:
        "Turn your favorite memories, photos, and personal messages into a beautiful interactive experience.",
    },
    other: {
      title: "Personalized Digital Gifts and Experiences",
      description:
        "Create a unique digital gift with personal messages, photos, and interactive surprises.",
    },
  },

  am: {
    birthday: {
      title: "የልደት ስጦታ እና ልዩ የልደት መልእክት",
      description: "ለምትወዱት ሰው የልደት ስጦታ፣ የግል መልእክት እና የማይረሳ ዲጂታል ድንቅ ነገር ይፍጠሩ።",
    },
    love: {
      title: "የፍቅር ስጦታ እና የፍቅር መልእክት",
      description: "ለምትወዱት ሰው ልዩ የፍቅር መልእክት፣ ዲጂታል ስጦታ እና የማይረሳ ድንቅ ነገር ይፍጠሩ።",
    },
    friendship: {
      title: "የጓደኝነት ስጦታ እና ትዝታዎች",
      description: "ለጓደኛዎ የግል መልእክት፣ የጓደኝነት ስጦታ እና ልዩ ትዝታዎችን ይፍጠሩ።",
    },
    apology: {
      title: "የይቅርታ መልእክት እና ልዩ ስጦታ",
      description: "ስሜትዎን በልብ የሚነካ የይቅርታ መልእክት እና የግል ዲጂታል ስጦታ ይግለጹ።",
    },
    congratulations: {
      title: "የእንኳን ደስ አለዎት ስጦታ",
      description: "ለምትወዱት ሰው ስኬት ልዩ የእንኳን ደስ አለዎት መልእክት እና ዲጂታል ስጦታ ይፍጠሩ።",
    },
    graduation: {
      title: "የምረቃ ስጦታ እና የእንኳን ደስ አለዎት መልእክት",
      description: "የምረቃ በዓልን በግል መልእክት፣ ዲጂታል ስጦታ እና ልዩ ትዝታ ያክብሩ።",
    },
    appreciation: {
      title: "የምስጋና ስጦታ እና መልእክት",
      description: "ለምታመሰግኑት ሰው የምስጋና መልእክት እና ልዩ የዲጂታል ስጦታ ይፍጠሩ።",
    },
    proposal: {
      title: "የፍቅር ጥያቄ እና ልዩ የዲጂታል ስጦታ",
      description: "የፍቅር ስሜትዎን በልዩ መልእክት እና በማይረሳ ዲጂታል ድንቅ ነገር ይግለጹ።",
    },
    memory: {
      title: "የማይረሱ ትዝታዎች እና የፎቶ ስጦታ",
      description: "የምትወዷቸውን ፎቶዎች፣ ትዝታዎች እና መልእክቶች ወደ ልዩ ዲጂታል ተሞክሮ ይቀይሩ።",
    },
    other: {
      title: "የግል ዲጂታል ስጦታዎች እና መልእክቶች",
      description: "ለልዩ ሰው የግል መልእክት፣ ፎቶዎች እና ድንቅ ነገሮች ያሉበት ዲጂታል ስጦታ ይፍጠሩ።",
    },
  },

  ti: {
    birthday: {
      title: "ናይ ልደት ህያብን ፍሉይ መልእኽትን",
      description: "ንእትፈትውዎ ሰብ ፍሉይ ናይ ልደት ህያብን ብሕታዊ መልእኽትን ፍጠሩ።",
    },
    love: {
      title: "ናይ ፍቕሪ ህያብን መልእኽትን",
      description: "ንእትፈትውዎ ሰብ ናይ ፍቕሪ መልእኽቲ፣ ዲጂታላዊ ህያብን ፍሉይ ተገራሚ ነገርን ፍጠሩ።",
    },
    friendship: {
      title: "ናይ ዕርክነት ህያብን ዝኽርታትን",
      description: "ንዓርክኹም ብሕታዊ መልእኽቲ፣ ናይ ዕርክነት ህያብን ፍሉይ ዝኽርታትን ፍጠሩ።",
    },
    apology: {
      title: "ናይ ይቕረታ መልእኽትን ህያብን",
      description: "ስምዒትኩም ብልቢ ዝትንክፍ ናይ ይቕረታ መልእኽቲ ግለጹ።",
    },
    congratulations: {
      title: "ናይ እንቋዕ ሓጎሰካ ህያብ",
      description: "ንዓወት እትፈትውዎ ሰብ ብፍሉይ መልእኽትን ዲጂታላዊ ህያብን ኣብዕሉ።",
    },
    graduation: {
      title: "ናይ ምረቓ ህያብን መልእኽትን",
      description: "ናይ ምረቓ በዓል ብብሕታዊ መልእኽቲን ፍሉይ ዲጂታላዊ ህያብን ኣብዕሉ።",
    },
    appreciation: {
      title: "ናይ ምስጋና ህያብን መልእኽትን",
      description: "ንእተመስግንዎ ሰብ ናይ ምስጋና መልእኽትን ፍሉይ ህያብን ፍጠሩ።",
    },
    proposal: {
      title: "ናይ ፍቕሪ ሕቶን ፍሉይ ህያብን",
      description: "ናይ ፍቕሪ ስምዒትኩም ብፍሉይ መልእኽትን ዘይርሳዕ ዲጂታላዊ ተመኩሮን ግለጹ።",
    },
    memory: {
      title: "ዘይርሳዕ ዝኽርታትን ናይ ፎቶ ህያብን",
      description: "ዝፈትውዎም ፎቶታትን ዝኽርታትን መልእኽትታትን ናብ ፍሉይ ዲጂታላዊ ተመኩሮ ቀይሩ።",
    },
    other: {
      title: "ብሕታዊ ዲጂታላዊ ህያባትን መልእኽትታትን",
      description: "ንፍሉይ ሰብ ብሕታዊ መልእኽትታትን ፎቶታትን ዘለዎ ዲጂታላዊ ህያብ ፍጠሩ።",
    },
  },
};

function getLanguage(value: unknown): Language {
  return value === "am" || value === "ti" ? value : "en";
}

function getContent(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

async function getPublicExperience(slug: string) {
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(slug)) {
    return null;
  }

  const db = supabaseAdmin();

  const { data, error } = await db
    .from("experiences")
    .select("id,owner_id,title,occasion,content,plan_at_publish,expires_at")
    .eq("slug", slug)
    .eq("status", "published")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (error || !data) return null;

  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const experience = await getPublicExperience(slug);

  if (!experience) {
    return {
      title: "Experience unavailable | Yelebe",
      robots: { index: false, follow: false },
    };
  }

  const content = getContent(experience.content);
  const language = getLanguage(content.language);
  const occasion =
    SEO_TEXT[language][experience.occasion] || SEO_TEXT[language].other;

  const customTitle =
    typeof experience.title === "string" ? experience.title.trim() : "";

  const title = customTitle
    ? `${customTitle} — ${occasion.title}`
    : occasion.title;

  const canonicalUrl = `${SITE_URL}/e/${slug}`;

  return {
    title,
    description: occasion.description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
      },
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      siteName: "Yelebe",
      title,
      description: occasion.description,
      locale:
        language === "am" ? "am_ET" : language === "ti" ? "ti_ET" : "en_US",
    },
    twitter: {
      card: "summary",
      title,
      description: occasion.description,
    },
  };
}

function isValidPhotoPath(path: unknown, ownerId: string): path is string {
  if (typeof path !== "string") return false;

  const prefix = `${ownerId}/`;

  if (
    !path.startsWith(prefix) ||
    path.includes("..") ||
    path.includes("\\") ||
    path.includes("?") ||
    path.includes("#")
  ) {
    return false;
  }

  const filename = path.slice(prefix.length);

  return (
    filename.length > 0 &&
    !filename.includes("/") &&
    /\.(jpg|png|webp|gif)$/i.test(filename)
  );
}

export default async function PublicExperience({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const experience = await getPublicExperience(slug);

  if (!experience) {
    notFound();
  }

  const content = getContent(experience.content);
  const storedPhotos = Array.isArray(content.photos) ? content.photos : [];

  const db = supabaseAdmin();

  const photos = await Promise.all(
    storedPhotos.map(async (photo: unknown) => {
      if (!photo || typeof photo !== "object") {
        return null;
      }

      const item = photo as Record<string, unknown>;
      const path = item.path;

      if (!isValidPhotoPath(path, experience.owner_id)) {
        return null;
      }

      try {
        const { data, error } = await db.storage
          .from(BUCKET)
          .createSignedUrl(path, SIGNED_URL_LIFETIME);

        if (error || !data?.signedUrl) {
          return null;
        }

        return {
          id: typeof item.id === "string" ? item.id : path,
          path,
          url: data.signedUrl,
          caption: typeof item.caption === "string" ? item.caption : "",
          alt: typeof item.alt === "string" ? item.alt : "",
        };
      } catch {
        return null;
      }
    }),
  );

  const validPhotos = photos.filter(
    (photo): photo is NonNullable<typeof photo> => photo !== null,
  );

  return (
    <RecipientExperience
      title={experience.title}
      occasion={experience.occasion}
      content={
        {
          ...content,
          photos: validPhotos,
        } as ComponentProps<typeof RecipientExperience>["content"]
      }
      branded={experience.plan_at_publish !== "premium"}
    />
  );
}
