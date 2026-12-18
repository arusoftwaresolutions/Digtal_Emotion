/** Mirrors the PostgreSQL calendar-interval entitlement rules for isolated unit tests. */
export type PremiumTerm = "premium_monthly" | "premium_yearly";
export function premiumExpiryFromApproval(
  approvedAt: Date,
  term: PremiumTerm,
): Date {
  if (!Number.isFinite(approvedAt.getTime()))
    throw new Error("Invalid approval timestamp");
  const result = new Date(approvedAt);
  const day = result.getDate();
  if (term === "premium_monthly") {
    result.setDate(1);
    result.setMonth(result.getMonth() + 1);
  } else {
    result.setDate(1);
    result.setFullYear(result.getFullYear() + 1);
  }
  const lastDay = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0,
  ).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}
export function hasPremiumAccess(
  plan: string,
  premiumUntil: string | Date | null | undefined,
  now = new Date(),
): boolean {
  if (plan !== "premium" || !premiumUntil) return false;
  const expiry =
    premiumUntil instanceof Date ? premiumUntil : new Date(premiumUntil);
  return Number.isFinite(expiry.getTime()) && now.getTime() < expiry.getTime();
}
export function publishedExperienceExpiry(
  publishedAt: Date,
  plan: "free" | "premium",
): Date {
  return new Date(
    publishedAt.getTime() + (plan === "premium" ? 30 : 7) * 86400000,
  );
}
