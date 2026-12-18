"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
export default function Account() {
  const [user, setUser] = useState<any>(null),
    [account, setAccount] = useState<any>(null),
    [password, setPassword] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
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
    if (user)
      authFetch("/api/account")
        .then((r) => r.json())
        .then(setAccount);
  }, [user]);
  async function change() {
    if (password.length < 8) return;
    setBusy(true);
    const { error } = await supabaseBrowser().auth.updateUser({ password });
    setBusy(false);
    if (error) setMessage(error.message);
    else {
      setPassword("");
      setMessage("Password updated.");
    }
  }
  async function remove() {
    if (!confirm("Permanently delete your account and all experiences?"))
      return;
    const r = await authFetch("/api/account", { method: "DELETE" });
    if (r.ok) {
      await supabaseBrowser().auth.signOut();
      router.push("/");
    } else setMessage((await r.json()).error || "Could not delete account.");
  }
  return (
    <main className="auth-page">
      <Link href="/" className="brand auth-brand">
        yelebe<span>♥</span>
      </Link>
      <section className="auth-card">
        <div className="eyebrow">ACCOUNT SETTINGS</div>
        <h1>
          Your <em>account.</em>
        </h1>
        <p>{user?.email}</p>
        <p>
          Plan: <b>{account?.plan || "—"}</b>
        </p>
        {account?.premiumUntil && (
          <p>Premium ends: {new Date(account.premiumUntil).toLocaleString()}</p>
        )}
        <Link className="button button-secondary full" href="/pricing">
          View plans / change plan
        </Link>
        <label htmlFor="password">New password</label>
        <input
          id="password"
          type="password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
        />
        <button
          className="button button-primary full"
          disabled={busy || password.length < 8}
          onClick={change}
        >
          Update password
        </button>
        {message && <p className="notice-text">{message}</p>}
        <hr />
        <button className="quiet-button danger-text" onClick={remove}>
          Delete account and data
        </button>
        <Link href="/dashboard" className="back-link">
          Back to dashboard
        </Link>
      </section>
    </main>
  );
}
