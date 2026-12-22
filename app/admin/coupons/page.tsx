"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
import {
  ArrowLeft,
  Ticket,
  Plus,
  RefreshCw,
  Copy,
  Power,
  Users,
  CalendarDays,
  Pencil,
  X,
  Save,
} from "lucide-react";

type Coupon = {
  id: string;
  code: string;
  duration_days: number;
  max_redemptions: number | null;
  redemption_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
};

type Redemption = {
  id: string;
  coupon_id: string;
  user_id: string;
  email: string;
  display_name: string;
  redeemed_at: string;
  duration_days: number;
  premium_until: string;
};

type CouponForm = {
  id: string;
  code: string;
  duration: string;
  maxRedemptions: string;
  startsAt: string;
  expiresAt: string;
};

function toLocalDateTime(value: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return local.toISOString().slice(0, 16);
}
function toUtcISOString(value: string): string | null {
  if (!value) return null;

  // datetime-local is interpreted using the browser's local timezone.
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString();
}
export default function AdminCoupons() {
  const router = useRouter();

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);

  const [code, setCode] = useState("");
  const [duration, setDuration] = useState("30");
  const [maxRedemptions, setMaxRedemptions] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const [editing, setEditing] = useState<CouponForm | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [showHistory, setShowHistory] = useState(true);

  async function load() {
    setError("");

    const response = await authFetch("/api/admin/coupons", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not load coupons.");
    }

    setCoupons(data.coupons || []);
    setRedemptions(data.redemptions || []);
  }

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      const { data, error: authError } = await supabaseBrowser().auth.getUser();

      if (!active) return;

      if (authError || !data.user) {
        router.replace("/login");
        return;
      }

      try {
        await load();
      } catch (e) {
        if (active) {
          setError(e instanceof Error ? e.message : "Could not load coupons.");
        }
      }
    }

    void checkAuth();

    return () => {
      active = false;
    };
  }, [router]);

  async function refresh() {
    if (refreshing || busy) return;

    setRefreshing(true);

    try {
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Refresh failed.");
    } finally {
      setRefreshing(false);
    }
  }

  async function createCoupon(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setBusy("create");
    setError("");
    setSuccess("");

    try {
      const response = await authFetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          duration_days: Number(duration),
          max_redemptions: maxRedemptions || null,
          starts_at: toUtcISOString(startsAt),
          expires_at: toUtcISOString(expiresAt),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not create coupon.");
      }

      setSuccess(`Coupon ${data.coupon.code} created successfully.`);
      setCode("");
      setDuration("30");
      setMaxRedemptions("");
      setStartsAt("");
      setExpiresAt("");

      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create coupon.");
    } finally {
      setBusy("");
    }
  }

  function startEditing(coupon: Coupon) {
    setEditing({
      id: coupon.id,
      code: coupon.code,
      duration: String(coupon.duration_days),
      maxRedemptions:
        coupon.max_redemptions === null ? "" : String(coupon.max_redemptions),
      startsAt: toLocalDateTime(coupon.starts_at),
      expiresAt: toLocalDateTime(coupon.expires_at),
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditing() {
    setEditing(null);
    setError("");
  }

  async function saveCoupon(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editing) return;

    setBusy("edit");
    setError("");
    setSuccess("");

    try {
      const response = await authFetch("/api/admin/coupons", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          code: editing.code,
          duration_days: Number(editing.duration),
          max_redemptions: editing.maxRedemptions || null,
          starts_at: toUtcISOString(editing.startsAt),
          expires_at: toUtcISOString(editing.expiresAt),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update coupon.");
      }

      setSuccess(`Coupon ${data.coupon.code} updated successfully.`);
      setEditing(null);

      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update coupon.");
    } finally {
      setBusy("");
    }
  }

  async function toggleCoupon(coupon: Coupon) {
    const nextStatus = !coupon.is_active;

    if (
      !confirm(
        nextStatus
          ? `Activate coupon ${coupon.code}?`
          : `Deactivate coupon ${coupon.code}?`,
      )
    ) {
      return;
    }

    setBusy(coupon.id);
    setError("");
    setSuccess("");

    try {
      const response = await authFetch("/api/admin/coupons", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: coupon.id,
          is_active: nextStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update coupon.");
      }

      setSuccess(
        nextStatus
          ? `${coupon.code} is now active.`
          : `${coupon.code} has been deactivated.`,
      );

      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update coupon.");
    } finally {
      setBusy("");
    }
  }

  async function copyCode(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setSuccess(`Copied ${value}.`);
      setError("");
    } catch {
      setError("Could not copy the coupon code.");
    }
  }

  function formatDate(value: string | null) {
    if (!value) return "Not set";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Invalid date";

    return date.toLocaleString("en-ET", {
      timeZone: "Africa/Addis_Ababa",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }

  function couponRedemptions(couponId: string) {
    return redemptions.filter((item) => item.coupon_id === couponId);
  }

  return (
    <main className="dashboard-page">
      <header className="dash-nav">
        <Link href="/" className="brand">
          yelebe<span>♥</span>
        </Link>

        <Link href="/admin" className="button button-secondary">
          <ArrowLeft size={15} /> Admin center
        </Link>
      </header>

      <section className="dash-content">
        <div className="dash-heading">
          <div>
            <div className="eyebrow">PREMIUM MANAGEMENT</div>
            <h1>
              Premium <em>coupons.</em>
            </h1>
            <p>
              Create coupon codes, grant Premium access, and monitor
              redemptions.
            </p>
          </div>

          <button
            type="button"
            className="button button-secondary"
            onClick={() => void refresh()}
            disabled={refreshing || !!busy}
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {error && <p className="error-text">{error}</p>}
        {success && <p className="success-text">{success}</p>}

        {editing ? (
          <section
            className="admin-row"
            style={{
              display: "block",
              padding: "24px",
              marginTop: "25px",
            }}
          >
            <div className="eyebrow">EDIT COUPON</div>
            <h2>
              Update <em>{editing.code}.</em>
            </h2>
            <p>
              Changes apply to future redemptions. Existing redemption records
              and previously granted Premium time remain unchanged.
            </p>

            <form onSubmit={saveCoupon}>
              <label
                htmlFor="edit-coupon-code"
                style={{ display: "block", marginTop: "20px" }}
              >
                Coupon code
              </label>

              <input
                id="edit-coupon-code"
                value={editing.code}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    code: e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9_-]/g, ""),
                  })
                }
                minLength={3}
                maxLength={100}
                required
                style={{
                  display: "block",
                  width: "100%",
                  maxWidth: "500px",
                  padding: "12px",
                  borderRadius: "10px",
                  marginTop: "7px",
                }}
              />

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                  gap: "16px",
                  maxWidth: "700px",
                  marginTop: "16px",
                }}
              >
                <div>
                  <label htmlFor="edit-duration">Premium duration (days)</label>
                  <input
                    id="edit-duration"
                    type="number"
                    min="1"
                    max="3650"
                    step="1"
                    value={editing.duration}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        duration: e.target.value,
                      })
                    }
                    required
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "12px",
                      borderRadius: "10px",
                      marginTop: "7px",
                    }}
                  />
                </div>

                <div>
                  <label htmlFor="edit-limit">Maximum redemptions</label>
                  <input
                    id="edit-limit"
                    type="number"
                    min="1"
                    step="1"
                    value={editing.maxRedemptions}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        maxRedemptions: e.target.value,
                      })
                    }
                    placeholder="Unlimited"
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "12px",
                      borderRadius: "10px",
                      marginTop: "7px",
                    }}
                  />
                  <small className="muted-text">
                    Leave empty for unlimited redemptions.
                  </small>
                </div>

                <div>
                  <label htmlFor="edit-start">Available from (optional)</label>
                  <input
                    id="edit-start"
                    type="datetime-local"
                    value={editing.startsAt}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        startsAt: e.target.value,
                      })
                    }
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "12px",
                      borderRadius: "10px",
                      marginTop: "7px",
                    }}
                  />
                </div>

                <div>
                  <label htmlFor="edit-expiry">Expires at (optional)</label>
                  <input
                    id="edit-expiry"
                    type="datetime-local"
                    value={editing.expiresAt}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        expiresAt: e.target.value,
                      })
                    }
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "12px",
                      borderRadius: "10px",
                      marginTop: "7px",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  flexWrap: "wrap",
                  marginTop: "22px",
                }}
              >
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={!!busy}
                >
                  <Save size={16} />
                  {busy === "edit" ? "Saving..." : "Save changes"}
                </button>

                <button
                  type="button"
                  className="button button-secondary"
                  disabled={!!busy}
                  onClick={cancelEditing}
                >
                  <X size={16} /> Cancel
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section
            className="admin-row"
            style={{
              display: "block",
              padding: "24px",
              marginTop: "25px",
            }}
          >
            <div className="eyebrow">NEW COUPON</div>
            <h2>
              Create a <em>coupon.</em>
            </h2>
            <p>
              Each successful redemption grants the user the configured number
              of Premium days.
            </p>

            <form onSubmit={createCoupon}>
              <label
                htmlFor="coupon-code"
                style={{ display: "block", marginTop: "20px" }}
              >
                Coupon code
              </label>

              <input
                id="coupon-code"
                value={code}
                onChange={(e) =>
                  setCode(
                    e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""),
                  )
                }
                placeholder="e.g. YELEBE30"
                minLength={3}
                maxLength={100}
                required
                style={{
                  display: "block",
                  width: "100%",
                  maxWidth: "500px",
                  padding: "12px",
                  borderRadius: "10px",
                  marginTop: "7px",
                }}
              />

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                  gap: "16px",
                  maxWidth: "700px",
                  marginTop: "16px",
                }}
              >
                <div>
                  <label htmlFor="coupon-duration">
                    Premium duration (days)
                  </label>
                  <input
                    id="coupon-duration"
                    type="number"
                    min="1"
                    max="3650"
                    step="1"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    required
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "12px",
                      borderRadius: "10px",
                      marginTop: "7px",
                    }}
                  />
                </div>

                <div>
                  <label htmlFor="coupon-limit">Maximum redemptions</label>
                  <input
                    id="coupon-limit"
                    type="number"
                    min="1"
                    step="1"
                    value={maxRedemptions}
                    onChange={(e) => setMaxRedemptions(e.target.value)}
                    placeholder="Unlimited"
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "12px",
                      borderRadius: "10px",
                      marginTop: "7px",
                    }}
                  />
                  <small className="muted-text">
                    Leave empty for unlimited redemptions.
                  </small>
                </div>

                <div>
                  <label htmlFor="coupon-start">
                    Available from (optional)
                  </label>
                  <input
                    id="coupon-start"
                    type="datetime-local"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "12px",
                      borderRadius: "10px",
                      marginTop: "7px",
                    }}
                  />
                </div>

                <div>
                  <label htmlFor="coupon-expiry">Expires at (optional)</label>
                  <input
                    id="coupon-expiry"
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "12px",
                      borderRadius: "10px",
                      marginTop: "7px",
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="button button-primary"
                disabled={!!busy}
                style={{ marginTop: "22px" }}
              >
                <Plus size={16} />
                {busy === "create" ? "Creating..." : "Create coupon"}
              </button>
            </form>
          </section>
        )}

        <section style={{ marginTop: "45px" }}>
          <div className="eyebrow">COUPON INVENTORY</div>
          <h2>Created coupons</h2>
          <p>Review usage and control whether a coupon can be redeemed.</p>

          {!coupons.length ? (
            <p>No coupons have been created yet.</p>
          ) : (
            <div className="experience-list">
              {coupons.map((coupon) => {
                const used = coupon.redemption_count;
                const limit = coupon.max_redemptions;
                const history = couponRedemptions(coupon.id);

                return (
                  <article
                    key={coupon.id}
                    className="experience-row admin-row"
                    style={{
                      display: "block",
                      padding: "22px",
                      marginTop: "15px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "15px",
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <h3
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "9px",
                            flexWrap: "wrap",
                          }}
                        >
                          <Ticket size={19} />
                          {coupon.code}

                          <button
                            type="button"
                            className="quiet-button"
                            onClick={() => void copyCode(coupon.code)}
                            title="Copy coupon code"
                          >
                            <Copy size={14} /> Copy
                          </button>
                        </h3>

                        <p>
                          <strong>{coupon.duration_days} Premium days</strong>
                          {" · "}
                          {used} redemption{used === 1 ? "" : "s"}
                          {" · "}
                          {limit === null
                            ? "Unlimited capacity"
                            : `${Math.max(0, limit - used)} remaining of ${limit}`}
                        </p>

                        <p>
                          <CalendarDays size={14} /> Starts:{" "}
                          {formatDate(coupon.starts_at)}
                        </p>

                        <p>
                          <CalendarDays size={14} /> Expires:{" "}
                          {formatDate(coupon.expires_at)}
                        </p>

                        <small className="muted-text">
                          Created: {formatDate(coupon.created_at)}
                        </small>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          flexWrap: "wrap",
                        }}
                      >
                        <span
                          className={`status ${
                            coupon.is_active
                              ? "status-approved"
                              : "status-rejected"
                          }`}
                        >
                          {coupon.is_active ? "Active" : "Inactive"}
                        </span>

                        <button
                          type="button"
                          className="button button-secondary"
                          disabled={!!busy}
                          onClick={() => startEditing(coupon)}
                        >
                          <Pencil size={14} /> Edit
                        </button>

                        <button
                          type="button"
                          className={
                            coupon.is_active
                              ? "button button-secondary"
                              : "button button-primary"
                          }
                          disabled={!!busy}
                          onClick={() => void toggleCoupon(coupon)}
                        >
                          <Power size={14} />
                          {busy === coupon.id
                            ? "Updating..."
                            : coupon.is_active
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </div>
                    </div>

                    <div style={{ marginTop: "20px" }}>
                      <button
                        type="button"
                        className="quiet-button"
                        onClick={() => setShowHistory((current) => !current)}
                      >
                        <Users size={15} />
                        {showHistory ? "Hide" : "View"} redemption history (
                        {history.length})
                      </button>

                      {showHistory && (
                        <div style={{ marginTop: "12px" }}>
                          {!history.length ? (
                            <p className="muted-text">
                              No users have redeemed this coupon yet.
                            </p>
                          ) : (
                            <div style={{ overflowX: "auto" }}>
                              <table
                                style={{
                                  width: "100%",
                                  borderCollapse: "collapse",
                                  textAlign: "left",
                                }}
                              >
                                <thead>
                                  <tr>
                                    <th style={{ padding: "10px" }}>User</th>
                                    <th style={{ padding: "10px" }}>
                                      Redeemed
                                    </th>
                                    <th style={{ padding: "10px" }}>
                                      Duration
                                    </th>
                                    <th style={{ padding: "10px" }}>
                                      Premium until
                                    </th>
                                  </tr>
                                </thead>

                                <tbody>
                                  {history.map((item) => (
                                    <tr key={item.id}>
                                      <td style={{ padding: "10px" }}>
                                        {item.display_name
                                          ? `${item.display_name} · `
                                          : ""}
                                        {item.email}
                                      </td>

                                      <td style={{ padding: "10px" }}>
                                        {formatDate(item.redeemed_at)}
                                      </td>

                                      <td style={{ padding: "10px" }}>
                                        {item.duration_days} days
                                      </td>

                                      <td style={{ padding: "10px" }}>
                                        {formatDate(item.premium_until)}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="dash-bottom" style={{ marginTop: "35px" }}>
          <Link href="/admin">Back to Admin center</Link>
        </div>
      </section>
    </main>
  );
}
