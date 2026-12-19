"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
import { Heart, Mail, ArrowLeft, Eye, EyeOff } from "lucide-react";
export default function Login() {
  const [mode, setMode] = useState<
    "login" | "register" | "reset" | "new-password"
  >("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [plan, setPlan] = useState("free");
  const [prices, setPrices] = useState<any>(null);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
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
      }
    });

    return () => subscription.unsubscribe();
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const supabase = supabaseBrowser();
    try {
      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: name.trim(), selected_plan: plan },
            emailRedirectTo: `${location.origin}/login`,
          },
        });
        if (error) throw error;
        setNotice("Account created. Verify your email, then sign in.");
        setMode("login");
      } else if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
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
          await supabase.auth.updateUser({ data: { selected_plan: "free" } });
          router.push(`/upgrade?plan=${chosen}`);
        } else router.push("/dashboard");
      } else if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${location.origin}/login`,
        });
        if (error) throw error;
        setNotice("Password reset email sent.");
      } else {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setNotice("Password updated. Sign in with your new password.");
        setPassword("");
        setMode("login");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Authentication failed.");
    } finally {
      setBusy(false);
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
          <button className="button button-primary full" disabled={busy}>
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
              <button onClick={() => setMode("login")}>Sign in</button>
            </>
          ) : mode === "login" ? (
            <>
              New to Yelebe?{" "}
              <button onClick={() => setMode("register")}>
                Create an account
              </button>
            </>
          ) : (
            <button onClick={() => setMode("login")}>Back to sign in</button>
          )}
        </div>
        {mode === "login" && (
          <button className="quiet-button" onClick={() => setMode("reset")}>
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
