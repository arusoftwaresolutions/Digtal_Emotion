"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function Account() {
  const [user, setUser] = useState<any>(null);
  const [account, setAccount] = useState<any>(null);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success",
  );
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    supabaseBrowser()
      .auth.getUser()
      .then(({ data }) => {
        if (!data.user) router.replace("/login");
        else setUser(data.user);
      });
  }, [router]);

  useEffect(() => {
    if (!user) return;

    authFetch("/api/account")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Could not load account.");
        setAccount(data);
      })
      .catch((e) => {
        setMessage(e.message || "Could not load account information.");
        setMessageType("error");
      })
      .finally(() => setLoading(false));
  }, [user]);

  async function change() {
    if (password.length < 8) {
      setMessage("Your password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    setBusy(true);
    setMessage("");

    const { error } = await supabaseBrowser().auth.updateUser({ password });

    setBusy(false);

    if (error) {
      setMessage(error.message);
      setMessageType("error");
    } else {
      setPassword("");
      setMessage("Your password has been updated successfully.");
      setMessageType("success");
    }
  }

  async function remove() {
    if (
      !confirm(
        "Permanently delete your account and all associated experiences? This action cannot be undone.",
      )
    )
      return;

    setBusy(true);

    try {
      const r = await authFetch("/api/account", { method: "DELETE" });
      const data = await r.json();

      if (!r.ok) {
        throw new Error(data.error || "Could not delete account.");
      }

      await supabaseBrowser().auth.signOut();
      router.push("/");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not delete account.");
      setMessageType("error");
      setBusy(false);
    }
  }

  const premiumActive =
    account?.plan === "premium" &&
    account?.premiumUntil &&
    new Date(account.premiumUntil).getTime() > Date.now();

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
        ) : (
          <>
            {/* PROFILE */}
            <section style={sectionStyle}>
              <h2>Profile information</h2>
              <p style={descriptionStyle}>
                Your account identity and registered email address.
              </p>

              <label>Email address</label>
              <input type="email" value={user?.email || ""} readOnly disabled />

              <p style={{ fontSize: "12px", color: "#888", marginTop: "8px" }}>
                This is the email address associated with your Yelebe account.
              </p>
            </section>

            {/* SUBSCRIPTION */}
            <section style={sectionStyle}>
              <h2>Subscription</h2>
              <p style={descriptionStyle}>
                View your current plan and manage your subscription.
              </p>

              <div
                style={{
                  padding: "16px",
                  borderRadius: "12px",
                  background: "var(--surface, #f8f6f7)",
                  marginBottom: "17px",
                }}
              >
                <p style={{ fontSize: "13px", color: "#888", margin: 0 }}>
                  CURRENT PLAN
                </p>

                <h3 style={{ margin: "7px 0", fontSize: "20px" }}>
                  {account?.plan === "premium" ? "Premium" : "Free"}
                </h3>

                {account?.plan === "premium" && account?.premiumUntil && (
                  <p style={{ fontSize: "13px", color: "#777", margin: 0 }}>
                    {premiumActive
                      ? "Your Premium subscription ends on "
                      : "Your Premium subscription expired on "}
                    <strong>
                      {new Date(account.premiumUntil).toLocaleString()}
                    </strong>
                  </p>
                )}

                {account?.plan !== "premium" && (
                  <p style={{ fontSize: "13px", color: "#777", margin: 0 }}>
                    You're currently using the Free plan.
                  </p>
                )}
              </div>

              <Link
                className="button button-secondary full"
                href={premiumActive ? "/create" : "/pricing"}
              >
                {premiumActive
                  ? "Explore Premium products"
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
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter a new password"
              />

              <p style={{ fontSize: "12px", color: "#888", marginTop: "8px" }}>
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
                Delete my account and data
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
