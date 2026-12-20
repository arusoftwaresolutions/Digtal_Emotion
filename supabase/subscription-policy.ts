/**
 * Mirrors PostgreSQL UTC calendar-interval subscription rules.
 * Used by isolated subscription policy tests.
 */

export type PremiumTerm = "premium_monthly" | "premium_yearly";

export function premiumExpiryFromApproval(
  approvedAt: Date,
  term: PremiumTerm,
): Date {
  if (!Number.isFinite(approvedAt.getTime())) {
    throw new Error("Invalid approval timestamp");
  }

  if (term !== "premium_monthly" && term !== "premium_yearly") {
    throw new Error("Invalid subscription term");
  }

  const result = new Date(approvedAt);
  const originalDay = result.getUTCDate();

  // Move to the first day before changing the month or year.
  result.setUTCDate(1);

  if (term === "premium_monthly") {
    result.setUTCMonth(result.getUTCMonth() + 1);
  } else {
    result.setUTCFullYear(result.getUTCFullYear() + 1);
  }

  // Match PostgreSQL calendar arithmetic at month-end.
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();

  result.setUTCDate(Math.min(originalDay, lastDay));

  return result;
}

export function hasPremiumAccess(
  plan: string,
  premiumUntil: string | Date | null | undefined,
  now = new Date(),
  disabled = false,
): boolean {
  if (disabled || plan !== "premium" || !premiumUntil) {
    return false;
  }

  const expiry =
    premiumUntil instanceof Date ? premiumUntil : new Date(premiumUntil);

  if (!Number.isFinite(expiry.getTime())) {
    return false;
  }

  return now.getTime() < expiry.getTime();
}

export function publishedExperienceExpiry(
  publishedAt: Date,
  plan: "free" | "premium",
): Date {
  if (!Number.isFinite(publishedAt.getTime())) {
    throw new Error("Invalid publication timestamp");
  }

  if (plan !== "free" && plan !== "premium") {
    throw new Error("Invalid account plan");
  }

  const days = plan === "premium" ? 30 : 7;

  return new Date(publishedAt.getTime() + days * 86400000);
}
