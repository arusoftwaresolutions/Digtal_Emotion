"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Turnstile } from "@marsidev/react-turnstile";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
import { Heart, Mail, ArrowLeft, Eye, EyeOff } from "lucide-react";

type AuthMode = "login" | "register" | "reset" | "new-password";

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
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setCaptchaToken("");
    setCaptchaKey((key) => key + 1);
    setError("");
    setNotice("");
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
        const minutes = Math.ceil(retryAfter / 60);
        throw new Error(
          `${result.error || "Too many attempts."} Try again in approximately ${minutes} minute(s).`,
        );
      }

      throw new Error(result.error || "Request failed. Please try again.");
    }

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
        const result = await postAuthRequest("/api/auth/signup", {
          email: email.trim(),
          password,
          name: name.trim(),
          plan,
          captchaToken,
        });

        setPassword("");
        setMode("login");
        setCaptchaToken("");
        setCaptchaKey((key) => key + 1);
        setNotice(
          result.message ||
            "Account created. Check your email and verify your address before signing in.",
        );
      } else if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
          options: {
            captchaToken,
          },
        });

        if (error) throw error;

        if (!data.user.email_confirmed_at) {
          await supabase.auth.signOut();
          throw new Error("Please verify your email before signing in.");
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
          result.message || "Password reset email sent if the account exists.",
        );
      } else {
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
          <Heart />
        </div>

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
                  Premium yearly · {prices?.yearly_price_etb ?? "—"} ETB / year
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
              busy || (requiresCaptcha && (!captchaReady || !captchaSiteKey))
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

        {error && <p className="error-text">{error}</p>}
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
            <button onClick={() => changeMode("login")}>Back to sign in</button>
          )}
        </div>

        {mode === "login" && (
          <button className="quiet-button" onClick={() => changeMode("reset")}>
            Forgot password?
          </button>
        )}

        <Link href="/" className="back-link">
          <ArrowLeft size={14} /> Back to Yelebe
        </Link>
      </div>

      <p className="auth-foot">Made for the people who matter. ♡</p>
    </main>
  );
}
