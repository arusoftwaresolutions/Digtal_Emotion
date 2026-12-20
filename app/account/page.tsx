"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";

interface AccountData {
  email: string;
  displayName: string;
  plan: string;
  premiumUntil: string | null;
  premiumStartedAt: string | null;
  emailVerified: boolean;
}

export default function Account() {
  const [user, setUser] = useState<any>(null);
  const [account, setAccount] = useState<AccountData | null>(null);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success",
  );
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const { data, error } = await supabaseBrowser().auth.getUser();

        if (error) throw error;

        if (!data.user) {
          router.replace("/login");
          return;
        }

        if (active) setUser(data.user);
      } catch {
        router.replace("/login");
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!user) return;

    let active = true;

    async function loadAccount() {
      try {
        const response = await authFetch("/api/account");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load account information.");
        }

        if (active) setAccount(data);
      } catch (error) {
        if (active) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Could not load account information.",
          );
          setMessageType("error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAccount();

    return () => {
      active = false;
    };
  }, [user]);

  function showMessage(text: string, type: "success" | "error") {
    setMessage(text);
    setMessageType(type);
  }

  async function change() {
    if (password.length < 8) {
      showMessage("Your password must contain at least 8 characters.", "error");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const { error } = await supabaseBrowser().auth.updateUser({
        password,
      });

      if (error) throw error;

      setPassword("");
      showMessage("Your password has been updated successfully.", "success");
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Could not update your password.",
        "error",
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (
      !confirm(
        "Permanently delete your account and all associated experiences? This action cannot be undone.",
      )
    ) {
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const response = await authFetch("/api/account", {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete account.");
      }

      await supabaseBrowser().auth.signOut();
      router.replace("/");
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Could not delete account.",
        "error",
      );
      setBusy(false);
    }
  }

  const premiumActive =
    account?.plan === "premium" &&
    !!account.premiumUntil &&
    new Date(account.premiumUntil).getTime() > Date.now();

  const premiumExpired =
    account?.plan === "premium" && !!account.premiumUntil && !premiumActive;

  const sectionStyle = {
    borderTop: "1px solid var(--border, #e8e2e5)",
    paddingTop: "25px",
    marginTop: "25px",
  } as const;

  const descriptionStyle = {
    fontSize: "14px",
    lineHeight: 1.7,
    color: "var(--muted, #888)",
    marginTop: "7px",
    marginBottom: "17px",
  } as const;

  function formatDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Unavailable";

    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  return (
    <main className="auth-page">
      <Link href="/" className="brand auth-brand">
        yelebe<span>♥</span>
      </Link>

      <section className="auth-card account-settings">
        <div className="eyebrow">ACCOUNT SETTINGS</div>

        <h1>
          Your <em>account.</em>
        </h1>

        {message && (
          <div
            role="status"
            aria-live="polite"
            style={{
              padding: "12px 15px",
              borderRadius: "10px",
              marginTop: "18px",
              fontSize: "14px",
              lineHeight: 1.6,
              background: messageType === "success" ? "#edf8f0" : "#fff0f0",
              color: messageType === "success" ? "#267442" : "#b42318",
            }}
          >
            {message}
          </div>
        )}

        {loading ? (
          <p style={{ marginTop: "25px" }}>Loading your account...</p>
        ) : !account ? (
          <div style={{ marginTop: "25px" }}>
            <p>We couldn't load your account information.</p>
            <button
              className="button button-secondary full"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            {/* PROFILE */}
            <section style={sectionStyle}>
              <h2>Profile information</h2>

              <p style={descriptionStyle}>
                Your account identity and registered email address.
              </p>

              <label>Email address</label>
              <input
                type="email"
                value={user?.email || account.email || ""}
                readOnly
                disabled
              />

              <p
                style={{
                  fontSize: "12px",
                  color: "#888",
                  marginTop: "8px",
                }}
              >
                This is the email address associated with your Yelebe account.
              </p>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginTop: "12px",
                  fontSize: "13px",
                }}
              >
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: account.emailVerified ? "#27965b" : "#d4943a",
                  }}
                />

                <span>
                  {account.emailVerified
                    ? "Email verified"
                    : "Email not verified"}
                </span>
              </div>
            </section>

            {/* SUBSCRIPTION */}
            <section style={sectionStyle}>
              <h2>Subscription</h2>

              <p style={descriptionStyle}>
                View your current plan and manage your subscription.
              </p>

              <div
                style={{
                  padding: "18px",
                  borderRadius: "12px",
                  background: "var(--surface, #f8f6f7)",
                  marginBottom: "17px",
                }}
              >
                <p
                  style={{
                    fontSize: "12px",
                    color: "#888",
                    margin: 0,
                    letterSpacing: "0.7px",
                  }}
                >
                  CURRENT PLAN
                </p>

                <h3
                  style={{
                    margin: "7px 0",
                    fontSize: "22px",
                  }}
                >
                  {premiumActive ? "Premium" : "Free"}
                </h3>

                <p
                  style={{
                    fontSize: "13px",
                    color: "#777",
                    margin: 0,
                    lineHeight: 1.7,
                  }}
                >
                  {premiumActive
                    ? "Your Premium subscription is active."
                    : premiumExpired
                      ? "Your Premium subscription has expired. Your account is currently using Free plan limits."
                      : "You're currently using the Free plan."}
                </p>

                {account.premiumStartedAt && premiumActive && (
                  <p
                    style={{
                      fontSize: "13px",
                      color: "#777",
                      marginTop: "12px",
                    }}
                  >
                    Started:{" "}
                    <strong>{formatDate(account.premiumStartedAt)}</strong>
                  </p>
                )}

                {account.premiumUntil && (
                  <p
                    style={{
                      fontSize: "13px",
                      color: "#777",
                      marginTop: "8px",
                    }}
                  >
                    {premiumActive ? "Expires: " : "Expired: "}
                    <strong>{formatDate(account.premiumUntil)}</strong>
                  </p>
                )}
              </div>

              <Link
                className="button button-secondary full"
                href={premiumActive ? "/create" : "/pricing"}
              >
                {premiumActive
                  ? "Explore Premium experiences"
                  : premiumExpired
                    ? "Renew Premium"
                    : "View plans and upgrade"}
              </Link>
            </section>

            {/* SECURITY */}
            <section style={sectionStyle}>
              <h2>Security</h2>

              <p style={descriptionStyle}>
                Keep your account secure by choosing a strong password.
              </p>

              <label htmlFor="password">New password</label>

              <input
                id="password"
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter a new password"
              />

              <p
                style={{
                  fontSize: "12px",
                  color: "#888",
                  marginTop: "8px",
                }}
              >
                Use at least 8 characters.
              </p>

              <button
                className="button button-primary full"
                disabled={busy || password.length < 8}
                onClick={change}
              >
                {busy ? "Please wait..." : "Update password"}
              </button>
            </section>

            {/* DANGER ZONE */}
            <section
              style={{
                ...sectionStyle,
                borderTop: "1px solid #e8cccc",
              }}
            >
              <h2 style={{ color: "#a63d3d" }}>Delete account</h2>

              <p style={descriptionStyle}>
                Permanently remove your Yelebe account and associated data. This
                action cannot be undone.
              </p>

              <button
                className="quiet-button danger-text"
                style={{
                  fontSize: "14px",
                  padding: "10px 0",
                }}
                disabled={busy}
                onClick={remove}
              >
                {busy ? "Please wait..." : "Delete my account and data"}
              </button>
            </section>

            <div
              style={{
                borderTop: "1px solid var(--border, #e8e2e5)",
                marginTop: "20px",
                paddingTop: "18px",
              }}
            >
              <Link
                href="/dashboard"
                className="back-link"
                style={{
                  fontSize: "14px",
                  display: "inline-block",
                  padding: "6px 0",
                }}
              >
                ← Back to dashboard
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
