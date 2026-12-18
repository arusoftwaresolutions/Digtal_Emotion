"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
export default function AdminSettings() {
  const router = useRouter();
  const [monthly, setMonthly] = useState(""),
    [yearly, setYearly] = useState(""),
    [methods, setMethods] = useState<{ name: string; instructions: string }[]>(
      [],
    ),
    [limit, setLimit] = useState("12"),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    supabaseBrowser()
      .auth.getUser()
      .then(({ data }) => {
        if (!data.user) router.replace("/login");
        else void load();
      });
  }, [router]);
  async function load() {
    const r = await fetch("/api/admin/settings");
    const d = await r.json();
    if (!r.ok) {
      setMessage(d.error || "Unable to load settings.");
      return;
    }
    const s = d.settings;
    setMonthly(String(s.monthly_price_etb));
    setYearly(String(s.yearly_price_etb));
    setMethods(s.payment_methods || []);
    setLimit(String(s.premium_photo_limit || 12));
  }
  async function save() {
    setBusy(true);
    setMessage("");
    try {
      const r = await authFetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          monthly_price_etb: Number(monthly),
          yearly_price_etb: Number(yearly),
          payment_methods: methods,
          premium_photo_limit: Number(limit),
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setMessage("Platform settings saved.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="dashboard-page">
      <header className="dash-nav">
        <Link href="/admin" className="brand">
          yelebe<span>♥</span>
        </Link>
        <Link href="/admin">Admin home</Link>
      </header>
      <section className="dash-content">
        <div className="eyebrow">PLATFORM CONFIGURATION</div>
        <h1>
          Pricing & <em>payments.</em>
        </h1>
        <p>Changes appear on the pricing and upgrade pages immediately.</p>
        <div className="editor-grid">
          <div className="editor-section">
            <label>Monthly price (ETB)</label>
            <input
              type="number"
              min="0"
              value={monthly}
              onChange={(e) => setMonthly(e.target.value)}
            />
          </div>
          <div className="editor-section">
            <label>Yearly price (ETB)</label>
            <input
              type="number"
              min="0"
              value={yearly}
              onChange={(e) => setYearly(e.target.value)}
            />
          </div>
        </div>
        <div className="editor-section">
          <label>Premium photo limit (1–12)</label>
          <input
            type="number"
            min="1"
            max="12"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
          />
        </div>
        <div className="editor-section">
          <div className="label-line">
            <label>Payment methods and instructions</label>
            <button
              className="button button-secondary"
              onClick={() =>
                setMethods([...methods, { name: "", instructions: "" }])
              }
            >
              Add method
            </button>
          </div>
          {methods.map((m, i) => (
            <div className="payment-method" key={i}>
              <label>Method name</label>
              <input
                value={m.name}
                onChange={(e) =>
                  setMethods(
                    methods.map((x, j) =>
                      j === i ? { ...x, name: e.target.value } : x,
                    ),
                  )
                }
              />
              <label>Instructions shown to users</label>
              <textarea
                rows={3}
                value={m.instructions}
                onChange={(e) =>
                  setMethods(
                    methods.map((x, j) =>
                      j === i ? { ...x, instructions: e.target.value } : x,
                    ),
                  )
                }
              />
              <button
                className="quiet-button danger-text"
                onClick={() => setMethods(methods.filter((_, j) => j !== i))}
              >
                Remove method
              </button>
            </div>
          ))}
        </div>
        <button
          className="button button-primary"
          disabled={busy}
          onClick={save}
        >
          {busy ? "Saving…" : "Save platform settings"}
        </button>
        {message && <p className="notice-text">{message}</p>}
      </section>
    </main>
  );
}
