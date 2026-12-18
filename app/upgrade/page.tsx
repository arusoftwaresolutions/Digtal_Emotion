"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authFetch, supabaseBrowser } from "@/lib/supabase/client";
import { ArrowLeft, CheckCircle } from "lucide-react";
export default function Upgrade() {
  const router = useRouter();
  const [settings, setSettings] = useState<any>(null),
    [plan, setPlan] = useState("premium_monthly"),
    [payerName, setPayerName] = useState(""),
    [reference, setReference] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("plan");
    if (requested === "premium_yearly" || requested === "premium_monthly")
      setPlan(requested);
    supabaseBrowser()
      .auth.getUser()
      .then(({ data }) => {
        if (!data.user) router.replace("/login");
      });
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings || null));
  }, [router]);
  async function submit() {
    setBusy(true);
    setMessage("");
    try {
      const r = await authFetch("/api/payments/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, payerName, reference }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setMessage(
        "Request submitted. Premium activates only after manual payment approval.",
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not submit request.");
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
          Choose a subscription. Your term begins at the exact time an
          administrator approves your payment.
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
        <label htmlFor="reference">Payment reference / transaction ID</label>
        <input
          id="reference"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          maxLength={100}
          placeholder="Enter transaction reference"
        />
        <button
          className="button button-primary full"
          disabled={busy || !payerName.trim() || !reference.trim()}
          onClick={submit}
        >
          {busy ? "Submitting…" : "Submit for manual review"}
        </button>
        {message && (
          <p className="success-text">
            <CheckCircle size={16} />
            {message}
          </p>
        )}
        <Link href="/pricing" className="back-link">
          <ArrowLeft size={14} /> Back to pricing
        </Link>
      </section>
    </main>
  );
}
