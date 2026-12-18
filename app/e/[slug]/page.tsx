import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/server";
import RecipientExperience from "@/components/RecipientExperience";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
export default async function PublicExperience({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(slug)) notFound();
  const db = supabaseAdmin();
  const { data: exp } = await db
    .from("experiences")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (!exp) notFound();
  const photos = await Promise.all(
    (exp.content.photos || []).map(async (photo: any) => {
      const { data } = await db.storage
        .from("experience-media")
        .createSignedUrl(photo.path, 3600);
      return { ...photo, url: data?.signedUrl || "" };
    }),
  );
  return (
    <RecipientExperience
      title={exp.title}
      occasion={exp.occasion}
      content={{ ...exp.content, photos }}
      branded={exp.plan_at_publish !== "premium"}
    />
  );
}
