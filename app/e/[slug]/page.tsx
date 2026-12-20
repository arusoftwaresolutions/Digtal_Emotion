import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/server";
import RecipientExperience from "@/components/RecipientExperience";

export const dynamic = "force-dynamic";

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

const BUCKET = "experience-media";
const SIGNED_URL_LIFETIME = 60 * 60;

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

  // Public identifiers must have the expected format.
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(slug)) {
    notFound();
  }

  const db = supabaseAdmin();

  // Only currently published, unexpired experiences are accessible.
  const { data: experience, error } = await db
    .from("experiences")
    .select("id,owner_id,title,occasion,content,plan_at_publish,expires_at")
    .eq("slug", slug)
    .eq("status", "published")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (error || !experience) {
    notFound();
  }

  const content =
    experience.content &&
    typeof experience.content === "object" &&
    !Array.isArray(experience.content)
      ? experience.content
      : {};

  const storedPhotos = Array.isArray(content.photos) ? content.photos : [];

  // Generate signed URLs only for valid media belonging to
  // the owner of this experience.
  const photos = await Promise.all(
    storedPhotos.map(async (photo: unknown) => {
      if (!photo || typeof photo !== "object") {
        return null;
      }

      const item = photo as Record<string, unknown>;

      if (!isValidPhotoPath(item.path, experience.owner_id)) {
        return null;
      }

      try {
        const { data, error: signedError } = await db.storage
          .from(BUCKET)
          .createSignedUrl(item.path, SIGNED_URL_LIFETIME);

        if (signedError || !data?.signedUrl) {
          return null;
        }

        return {
          ...item,
          url: data.signedUrl,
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
      content={{
        ...content,
        photos: validPhotos,
      }}
      branded={experience.plan_at_publish !== "premium"}
    />
  );
}
