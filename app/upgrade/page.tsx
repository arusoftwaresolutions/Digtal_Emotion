"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authFetch, supabaseBrowser } from "@/lib/supabase/client";
import { ArrowLeft, CheckCircle, Upload } from "lucide-react";

export default function Upgrade() {
  const router = useRouter();
  const [settings, setSettings] = useState<any>(null);
  const [plan, setPlan] = useState("premium_monthly");
  const [payerName, setPayerName] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("plan");
    if (requested === "premium_yearly" || requested === "premium_monthly") {
      setPlan(requested);
    }

    supabaseBrowser()
      .auth.getUser()
      .then(({ data }) => {
        if (!data.user) router.replace("/login");
      });

    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings || null))
      .catch(() => setError("Could not load payment settings."));
  }, [router]);

  async function submit() {
    if (!payerName.trim() || !receipt) {
      setError("Enter the payer name and select your payment receipt.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const form = new FormData();
      form.append("plan", plan);
      form.append("payerName", payerName.trim());
      form.append("receipt", receipt);

      const r = await authFetch("/api/payments/request", {
        method: "POST",
        body: form,
      });

      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not submit request.");

      setMessage(
        "Receipt submitted. Premium activates only after manual payment approval.",
      );
      setPayerName("");
      setReceipt(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not submit request.");
    } finally {
      setBusy(false);
    }
  }

  const methods = settings?.payment_methods || [];

  return (
    <main className="auth-page">
      <Link href="/" className="brand auth-brand">
        yelebe<span>♥</span>
      </Link>

      <section className="auth-card">
        <div className="eyebrow">PREMIUM ACCESS</div>
        <h1>
          More room for
          <br />
          <em>your imagination.</em>
        </h1>

        <p>
          Choose a subscription. Your term begins when an administrator approves
          your payment.
        </p>

        {methods.map((m: any) => (
          <div className="payment-method" key={m.name}>
            <b>{m.name}</b>
            <p>{m.instructions}</p>
          </div>
        ))}

        <label>Subscription</label>
        <select value={plan} onChange={(e) => setPlan(e.target.value)}>
          <option value="premium_monthly">
            Monthly · {settings?.monthly_price_etb ?? "—"} ETB
          </option>
          <option value="premium_yearly">
            Yearly · {settings?.yearly_price_etb ?? "—"} ETB
          </option>
        </select>

        <label htmlFor="payer">Payer name</label>
        <input
          id="payer"
          value={payerName}
          onChange={(e) => setPayerName(e.target.value)}
          maxLength={80}
          placeholder="Name on payment"
        />

        <label htmlFor="receipt">Payment receipt screenshot</label>
        <input
          id="receipt"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setReceipt(e.target.files?.[0] || null)}
        />
        <p className="muted-text">
          Upload a clear JPG, PNG, or WebP screenshot. Maximum size: 5 MB.
        </p>

        {receipt && (
          <p className="success-text">
            <Upload size={16} /> {receipt.name}
          </p>
        )}

        <button
          className="button button-primary full"
          disabled={busy || !payerName.trim() || !receipt}
          onClick={submit}
        >
          {busy ? "Submitting…" : "Submit receipt for review"}
        </button>

        {error && <p className="error-text">{error}</p>}
        {message && (
          <p className="success-text">
            <CheckCircle size={16} /> {message}
          </p>
        )}

        <Link href="/pricing" className="back-link">
          <ArrowLeft size={14} /> Back to pricing
        </Link>
      </section>
    </main>
  );
}
