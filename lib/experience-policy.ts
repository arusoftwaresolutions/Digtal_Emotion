import type { ExperienceContent } from "./types";
import blueprints from "@/config/blueprints.json";

export type Plan = "free" | "premium";

/**
 * Returns the creator's effective subscription plan.
 *
 * Expired, disabled, or invalid Premium subscriptions
 * automatically fall back to Free.
 */
export function activePlan(profile: any): Plan {
  if (
    profile?.disabled ||
    profile?.plan !== "premium" ||
    !profile?.premium_until
  ) {
    return "free";
  }

  const premiumUntil = new Date(profile.premium_until).getTime();

  if (!Number.isFinite(premiumUntil) || premiumUntil <= Date.now()) {
    return "free";
  }

  return "premium";
}

/**
 * Read limits from the central Yelebe configuration.
 */
export function getPlanLimits(plan: Plan) {
  const config = plan === "premium" ? blueprints.premium : blueprints.free;

  return {
    maxPhotos: config.maxPhotos,
    maxLifetimeDays: config.maxLifetimeDays,
    branding: config.branding,
  };
}

/**
 * Get the maximum allowed published experience lifetime.
 */
export function getMaxLifetimeDays(plan: Plan): number {
  return getPlanLimits(plan).maxLifetimeDays;
}

/**
 * Validate and return the requested expiry duration.
 *
 * Free: maximum 7 days.
 * Premium: maximum 30 days.
 */
export function validateLifetimeDays(
  requestedDays: unknown,
  plan: Plan,
): number {
  const maximum = getMaxLifetimeDays(plan);

  if (
    requestedDays === undefined ||
    requestedDays === null ||
    requestedDays === ""
  ) {
    return maximum;
  }

  const days = Number(requestedDays);

  if (!Number.isFinite(days) || !Number.isInteger(days) || days < 1) {
    throw new Error("Expiry must be a valid number of days.");
  }

  if (days > maximum) {
    throw new Error(
      plan === "free"
        ? "Free experiences can remain published for up to 7 days."
        : "Premium experiences can remain published for up to 30 days.",
    );
  }

  return days;
}

/**
 * Validate uploaded media before saving experience content.
 *
 * This is server-side validation. Storage RLS and upload
 * endpoint authorization must also enforce these restrictions.
 */
export function validateMediaOwnership(
  content: ExperienceContent,
  uid: string,
  plan: Plan,
): void {
  const limits = getPlanLimits(plan);
  const photos = content.photos ?? [];

  if (photos.length > limits.maxPhotos) {
    throw new Error(
      plan === "free"
        ? "Personal photo uploads are a Premium feature."
        : `Your Premium plan allows up to ${limits.maxPhotos} photos.`,
    );
  }

  if (plan === "free" && content.effects?.musicUrl) {
    throw new Error("Background audio is a Premium feature.");
  }

  for (const photo of photos) {
    if (
      !photo.path ||
      typeof photo.path !== "string" ||
      !photo.path.startsWith(`${uid}/`)
    ) {
      throw new Error("A photo does not belong to your account.");
    }

    if (!photo.url || typeof photo.url !== "string") {
      throw new Error("Invalid media URL.");
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(photo.url);
    } catch {
      throw new Error("Invalid media URL.");
    }

    if (parsedUrl.protocol !== "https:") {
      throw new Error("Media URLs must use HTTPS.");
    }
  }
}
