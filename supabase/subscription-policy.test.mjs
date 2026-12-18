import assert from "node:assert/strict";
import {
  premiumExpiryFromApproval,
  hasPremiumAccess,
} from "./subscription-policy.ts";
const jan31 = new Date("2026-01-31T10:15:00.000Z");
assert.equal(
  premiumExpiryFromApproval(jan31, "premium_monthly").toISOString(),
  "2026-02-28T10:15:00.000Z",
);
assert.equal(
  premiumExpiryFromApproval(
    new Date("2026-12-17T12:00:00.000Z"),
    "premium_yearly",
  ).toISOString(),
  "2027-12-17T12:00:00.000Z",
);
assert.equal(
  premiumExpiryFromApproval(
    new Date("2024-02-29T12:00:00.000Z"),
    "premium_yearly",
  ).toISOString(),
  "2025-02-28T12:00:00.000Z",
);
assert.equal(
  hasPremiumAccess(
    "premium",
    "2026-12-17T12:00:00.000Z",
    new Date("2026-12-17T11:59:59.999Z"),
  ),
  true,
);
assert.equal(
  hasPremiumAccess(
    "premium",
    "2026-12-17T12:00:00.000Z",
    new Date("2026-12-17T12:00:00.000Z"),
  ),
  false,
);
console.log("Subscription policy checks passed");
