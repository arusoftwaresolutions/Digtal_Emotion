"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Turnstile } from "@marsidev/react-turnstile";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
import {
  Heart,
  Mail,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  Clock,
} from "lucide-react";

type AuthMode =
  | "login"
  | "register"
  | "reset"
  | "new-password"
  | "verification-sent";

export default function Login() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [plan, setPlan] = useState("free");
  const [prices, setPrices] = useState<any>(null);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);
  const [retryUntil, setRetryUntil] = useState<number | null>(null);
  const [retryRemaining, setRetryRemaining] = useState(0);

  const router = useRouter();

  const captchaSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

  const requiresCaptcha =
    mode === "login" || mode === "register" || mode === "reset";

  const captchaReady = Boolean(captchaToken);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("mode") === "signup") {
      setMode("register");
    }

    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => setPrices(d.settings || null))
      .catch(() => {});

    const {
      data: { subscription },
    } = supabaseBrowser().auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("new-password");
        setCaptchaToken("");
        setError("");
        setNotice("");
        setRetryUntil(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!retryUntil) {
      setRetryRemaining(0);
      return;
    }

    function updateRemaining() {
      const remaining = Math.max(
        0,
        Math.ceil((retryUntil! - Date.now()) / 1000),
      );

      setRetryRemaining(remaining);

      if (remaining <= 0) {
        setRetryUntil(null);
      }
    }

    updateRemaining();

    const interval = window.setInterval(updateRemaining, 1000);

    return () => window.clearInterval(interval);
  }, [retryUntil]);

  function formatWaitTime(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    if (minutes <= 0) {
      return `${remainingSeconds} second${remainingSeconds === 1 ? "" : "s"}`;
    }

    if (remainingSeconds === 0) {
      return `${minutes} minute${minutes === 1 ? "" : "s"}`;
    }

    return `${minutes} minute${minutes === 1 ? "" : "s"} and ${remainingSeconds} second${remainingSeconds === 1 ? "" : "s"}`;
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setCaptchaToken("");
    setCaptchaKey((key) => key + 1);
    setError("");
    setNotice("");
    setRetryUntil(null);
  }

  async function postAuthRequest(
    endpoint: string,
    payload: Record<string, string>,
  ) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      const retryAfter = Number(result.retryAfter || 0);

      if (response.status === 429 && retryAfter > 0) {
        setRetryUntil(Date.now() + retryAfter * 1000);

        throw new Error(
          `${result.error || "Too many attempts."} Please wait before trying again.`,
        );
      }

      throw new Error(result.error || "Request failed. Please try again.");
    }

    setRetryUntil(null);

    return result;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();

    setBusy(true);
    setError("");
    setNotice("");

    const supabase = supabaseBrowser();

    try {
      if (requiresCaptcha) {
        if (!captchaSiteKey) {
          throw new Error(
            "Security verification is not configured. Please try again later.",
          );
        }

        if (!captchaToken) {
          throw new Error(
            "Please complete the security verification before continuing.",
          );
        }
      }

      if (mode === "register") {
        const registeredEmail = email.trim();

        const result = await postAuthRequest("/api/auth/signup", {
          email: registeredEmail,
          password,
          name: name.trim(),
          plan,
          captchaToken,
        });

        setPassword("");
        setEmail(registeredEmail);
        setMode("verification-sent");
        setCaptchaToken("");
        setNotice("");
        setError("");

        if (result.message) {
          setNotice(result.message);
        }
      } else if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
          options: {
            captchaToken,
          },
        });

        if (error) {
          const message = error.message.toLowerCase();

          if (
            message.includes("email not confirmed") ||
            message.includes("email not verified") ||
            message.includes("not confirmed")
          ) {
            throw new Error(
              "Your email address has not been verified yet. Please check your inbox and spam folder for the verification email from Yelebe.",
            );
          }

          throw error;
        }

        if (!data.user.email_confirmed_at) {
          await supabase.auth.signOut();

          throw new Error(
            "Your email address has not been verified yet. Please check your inbox and spam folder for the verification email from Yelebe.",
          );
        }

        const chosen = String(data.user.user_metadata?.selected_plan || "free");

        const profileResponse = await authFetch("/api/account");

        const profile = profileResponse.ok
          ? await profileResponse.json()
          : { plan: "free" };

        if (chosen.startsWith("premium") && profile.plan !== "premium") {
          await supabase.auth.updateUser({
            data: { selected_plan: "free" },
          });

          router.push(`/upgrade?plan=${chosen}`);
        } else {
          router.push("/dashboard");
        }
      } else if (mode === "reset") {
        const result = await postAuthRequest("/api/auth/reset-password", {
          email: email.trim(),
          captchaToken,
        });

        setNotice(
          result.message ||
            "If an account exists for this email, a password reset email will be sent.",
        );
      } else if (mode === "new-password") {
        const { error } = await supabase.auth.updateUser({
          password,
        });

        if (error) throw error;

        setNotice("Password updated. Sign in with your new password.");

        setPassword("");
        setMode("login");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Authentication failed.");
    } finally {
      setBusy(false);

      if (requiresCaptcha) {
        setCaptchaToken("");
        setCaptchaKey((key) => key + 1);
      }
    }
  }

  return (
    <main className="auth-page">
      <Link href="/" className="brand auth-brand">
        yelebe<span>♥</span>
      </Link>

      <div className="auth-card">
        <div className="auth-icon">
          {mode === "verification-sent" ? <Mail /> : <Heart />}
        </div>

        {mode === "verification-sent" ? (
          <>
            <div className="eyebrow">ONE LAST STEP</div>

            <h1>
              Check your
              <br />
              <em>inbox.</em>
            </h1>

            <p>We've sent a verification email to:</p>

            <div
              style={{
                margin: "20px 0",
                padding: "14px",
                borderRadius: "12px",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                fontWeight: 600,
                overflowWrap: "anywhere",
                textAlign: "center",
              }}
            >
              {email}
            </div>

            <div
              style={{
                textAlign: "left",
                margin: "20px 0",
                lineHeight: 1.7,
              }}
            >
              <p>
                <CheckCircle2
                  size={17}
                  style={{
                    display: "inline",
                    verticalAlign: "middle",
                    marginRight: 8,
                  }}
                />
                Open the email sent by Yelebe.
              </p>

              <p>
                <CheckCircle2
                  size={17}
                  style={{
                    display: "inline",
                    verticalAlign: "middle",
                    marginRight: 8,
                  }}
                />
                Click the verification link to confirm your email address.
              </p>

              <p>
                <CheckCircle2
                  size={17}
                  style={{
                    display: "inline",
                    verticalAlign: "middle",
                    marginRight: 8,
                  }}
                />
                After verification, return here and sign in.
              </p>
            </div>

            <div
              style={{
                padding: "13px 15px",
                borderRadius: "10px",
                background: "rgba(255,255,255,0.045)",
                textAlign: "left",
                fontSize: "0.9rem",
                lineHeight: 1.6,
              }}
            >
              <strong>Can't find the email?</strong>
              <br />
              Check your Spam or Junk folder too. Sometimes verification emails
              end up there.
            </div>

            {notice && <p className="success-text">{notice}</p>}

            <button
              type="button"
              className="button button-primary full"
              style={{ marginTop: 24 }}
              onClick={() => changeMode("login")}
            >
              Continue to sign in <ArrowLeft size={16} />
            </button>

            <p
              style={{
                fontSize: "0.85rem",
                opacity: 0.7,
                marginTop: 14,
              }}
            >
              Make sure you verify your email before signing in.
            </p>
          </>
        ) : (
          <>
            <div className="eyebrow">YOUR CREATIVE SPACE</div>

            <h1>
              {mode === "register"
                ? "Make your account."
                : mode === "login"
                  ? "Welcome back."
                  : mode === "new-password"
                    ? "Choose a new password."
                    : "Reset your password."}
              <br />

              <em>
                {mode === "register"
                  ? "Make a little magic."
                  : mode === "login"
                    ? "Your worlds are waiting."
                    : mode === "new-password"
                      ? "A fresh start."
                      : "We can help."}
              </em>
            </h1>

            <p>
              {mode === "register"
                ? "Choose your plan and create an account. Premium starts only after payment is reviewed."
                : mode === "login"
                  ? "Sign in to continue creating meaningful moments."
                  : mode === "new-password"
                    ? "Choose a strong password for your account."
                    : "Enter your email and we will send a reset link."}
            </p>

            <form onSubmit={submit}>
              {mode === "register" && (
                <>
                  <label htmlFor="name">Your name</label>

                  <input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={80}
                    required
                    placeholder="Your name"
                  />

                  <label>Choose your plan</label>

                  <div className="plan-choice">
                    <label>
                      <input
                        type="radio"
                        name="plan"
                        checked={plan === "free"}
                        onChange={() => setPlan("free")}
                      />{" "}
                      Free · 0 ETB · no photos
                    </label>

                    <label>
                      <input
                        type="radio"
                        name="plan"
                        checked={plan === "premium_monthly"}
                        onChange={() => setPlan("premium_monthly")}
                      />{" "}
                      Premium monthly · {prices?.monthly_price_etb ?? "—"} ETB /
                      month
                    </label>

                    <label>
                      <input
                        type="radio"
                        name="plan"
                        checked={plan === "premium_yearly"}
                        onChange={() => setPlan("premium_yearly")}
                      />{" "}
                      Premium yearly · {prices?.yearly_price_etb ?? "—"} ETB /
                      year
                    </label>
                  </div>
                </>
              )}

              <label htmlFor="email">Email address</label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />

              {mode !== "reset" && (
                <>
                  <label htmlFor="password">
                    {mode === "new-password" ? "New password" : "Password"}
                  </label>

                  <div className="password-field">
                    <input
                      id="password"
                      type={show ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={8}
                      required
                      placeholder="At least 8 characters"
                    />

                    <button
                      type="button"
                      onClick={() => setShow(!show)}
                      aria-label="Toggle password visibility"
                    >
                      {show ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </>
              )}

              {requiresCaptcha && (
                <div className="captcha-container">
                  <label>Security verification</label>

                  {captchaSiteKey ? (
                    <Turnstile
                      key={captchaKey}
                      siteKey={captchaSiteKey}
                      onSuccess={(token) => setCaptchaToken(token)}
                      onExpire={() => setCaptchaToken("")}
                      onError={() => {
                        setCaptchaToken("");
                        setError(
                          "Security verification failed. Please refresh the challenge and try again.",
                        );
                      }}
                    />
                  ) : (
                    <p className="error-text">
                      Security verification is not configured.
                    </p>
                  )}
                </div>
              )}

              <button
                className="button button-primary full"
                disabled={
                  busy ||
                  (requiresCaptcha && (!captchaReady || !captchaSiteKey))
                }
              >
                {busy
                  ? "Please wait…"
                  : mode === "register"
                    ? "Create account"
                    : mode === "login"
                      ? "Sign in"
                      : mode === "new-password"
                        ? "Update password"
                        : "Send reset link"}{" "}
                <Mail size={16} />
              </button>
            </form>

            {error && (
              <div>
                <p className="error-text">{error}</p>

                {retryRemaining > 0 && (
                  <p
                    className="error-text"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 7,
                    }}
                  >
                    <Clock size={15} />
                    Try again in {formatWaitTime(retryRemaining)}.
                  </p>
                )}
              </div>
            )}

            {notice && <p className="success-text">{notice}</p>}

            <div className="auth-switch">
              {mode === "register" ? (
                <>
                  Already have an account?{" "}
                  <button onClick={() => changeMode("login")}>Sign in</button>
                </>
              ) : mode === "login" ? (
                <>
                  New to Yelebe?{" "}
                  <button onClick={() => changeMode("register")}>
                    Create an account
                  </button>
                </>
              ) : (
                <button onClick={() => changeMode("login")}>
                  Back to sign in
                </button>
              )}
            </div>

            {mode === "login" && (
              <button
                className="quiet-button"
                onClick={() => changeMode("reset")}
              >
                Forgot password?
              </button>
            )}

            <Link href="/" className="back-link">
              <ArrowLeft size={14} /> Back to Yelebe
            </Link>
          </>
        )}
      </div>

      <p className="auth-foot">Made for the people who matter. ♡</p>
    </main>
  );
}
