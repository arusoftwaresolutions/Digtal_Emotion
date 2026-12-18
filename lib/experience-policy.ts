import type { ExperienceContent } from "./types";
export function activePlan(profile: any): "free" | "premium" {
  return profile?.plan === "premium" &&
    profile?.premium_until &&
    new Date(profile.premium_until).getTime() > Date.now() &&
    !profile?.disabled
    ? "premium"
    : "free";
}
export function validateMediaOwnership(
  content: ExperienceContent,
  uid: string,
  plan: "free" | "premium",
) {
  const limit = plan === "premium" ? 12 : 0;
  if (content.photos.length > limit)
    throw new Error(
      plan === "free"
        ? "Photo uploads are a Premium feature."
        : "Your Premium plan allows up to 12 photos.",
    );
  if (plan === "free" && content.effects.musicUrl)
    throw new Error("Background audio is a Premium feature.");
  for (const photo of content.photos) {
    if (!photo.path.startsWith(`${uid}/`))
      throw new Error("A photo does not belong to your account.");
    if (!photo.url.startsWith("https://"))
      throw new Error("Invalid media URL.");
  }
}
