"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authFetch, supabaseBrowser } from "@/lib/supabase/client";
import { ArrowLeft, CheckCircle, Upload, X, XCircle } from "lucide-react";

type Plan = "premium_monthly" | "premium_yearly";

type PaymentMethod = {
  name: string;
  instructions: string;
};

type PaymentSettings = {
  monthly_price_etb: number | null;
  yearly_price_etb: number | null;
  payment_methods: PaymentMethod[];
};

type ModalState = {
  type: "success" | "error";
  message: string;
} | null;

export default function Upgrade() {
  const router = useRouter();

  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [plan, setPlan] = useState<Plan>("premium_monthly");
  const [payerName, setPayerName] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const requested = new URLSearchParams(window.location.search).get("plan");

      if (requested === "premium_yearly" || requested === "premium_monthly") {
        setPlan(requested);
      }

      try {
        const { data } = await supabaseBrowser().auth.getUser();

        if (!data.user) {
          router.replace("/login");
          return;
        }

        const response = await fetch("/api/payment-settings", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Could not load payment settings.");
        }

        if (active) {
          setSettings(result.settings as PaymentSettings);
        }
      } catch (error) {
        if (active) {
          setModal({
            type: "error",
            message:
              error instanceof Error
                ? error.message
                : "Could not load payment settings. Please refresh the page.",
          });
        }
      } finally {
        if (active) {
          setSettingsLoading(false);
        }
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router]);

  const selectedPrice =
    plan === "premium_monthly"
      ? settings?.monthly_price_etb
      : settings?.yearly_price_etb;

  const priceConfigured =
    typeof selectedPrice === "number" &&
    Number.isFinite(selectedPrice) &&
    selectedPrice >= 0;

  const methods = settings?.payment_methods ?? [];

  async function submit() {
    if (!settings || !priceConfigured) {
      setModal({
        type: "error",
        message:
          "The selected subscription price is not configured. Please contact the administrator.",
      });
      return;
    }

    if (!payerName.trim() || !receipt) {
      setModal({
        type: "error",
        message: "Enter the payer name and select your payment receipt.",
      });
      return;
    }

    setBusy(true);
    setModal(null);

    try {
      const form = new FormData();
      form.append("plan", plan);
      form.append("payerName", payerName.trim());
      form.append("receipt", receipt);

      const response = await authFetch("/api/payments/request", {
        method: "POST",
        body: form,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Could not submit your payment receipt.",
        );
      }

      setModal({
        type: "success",
        message:
          "Your receipt was submitted successfully. Premium will activate after payment approval. Redirecting to your dashboard...",
      });

      window.setTimeout(() => {
        router.replace("/dashboard");
      }, 1800);
    } catch (error) {
      setModal({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Could not submit your payment receipt. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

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

        {settingsLoading ? (
          <p className="muted-text">Loading payment instructions...</p>
        ) : settings ? (
          methods.length > 0 ? (
            methods.map((method, index) => (
              <div className="payment-method" key={`${method.name}-${index}`}>
                <b>{method.name}</b>
                <p>{method.instructions}</p>
              </div>
            ))
          ) : (
            <p className="muted-text">
              Payment methods have not been configured yet. Please contact the
              administrator.
            </p>
          )
        ) : (
          <p className="muted-text">
            Payment settings are unavailable. Please refresh the page.
          </p>
        )}

        <label htmlFor="subscription">Subscription</label>
        <select
          id="subscription"
          value={plan}
          onChange={(event) => setPlan(event.target.value as Plan)}
          disabled={busy || settingsLoading || !settings}
        >
          <option value="premium_monthly">
            Monthly ·{" "}
            {settings?.monthly_price_etb != null
              ? `${settings.monthly_price_etb.toLocaleString()} ETB`
              : "Not configured"}
          </option>
          <option value="premium_yearly">
            Yearly ·{" "}
            {settings?.yearly_price_etb != null
              ? `${settings.yearly_price_etb.toLocaleString()} ETB`
              : "Not configured"}
          </option>
        </select>

        <label htmlFor="payer">Payer name</label>
        <input
          id="payer"
          value={payerName}
          onChange={(event) => setPayerName(event.target.value)}
          maxLength={80}
          placeholder="Name on payment"
          disabled={busy}
        />

        <label htmlFor="receipt">Payment receipt screenshot</label>
        <input
          id="receipt"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => setReceipt(event.target.files?.[0] || null)}
          disabled={busy}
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
          disabled={
            busy ||
            settingsLoading ||
            !settings ||
            !priceConfigured ||
            methods.length === 0 ||
            !payerName.trim() ||
            !receipt
          }
          onClick={submit}
        >
          {busy
            ? "Submitting…"
            : settingsLoading
              ? "Loading payment settings..."
              : "Submit receipt for review"}
        </button>

        <Link href="/pricing" className="back-link">
          <ArrowLeft size={14} /> Back to pricing
        </Link>
      </section>

      {modal && (
        <div
          className="payment-modal-overlay"
          role="presentation"
          onClick={() => {
            if (!busy && modal.type === "error") {
              setModal(null);
            }
          }}
        >
          <div
            className="payment-modal"
            role="alertdialog"
            aria-modal="true"
            aria-live="assertive"
            onClick={(event) => event.stopPropagation()}
          >
            {modal.type === "success" ? (
              <CheckCircle className="payment-modal-icon success" size={48} />
            ) : (
              <XCircle className="payment-modal-icon error" size={48} />
            )}

            <h2>
              {modal.type === "success"
                ? "Receipt submitted!"
                : "Submission failed"}
            </h2>

            <p>{modal.message}</p>

            {modal.type === "error" && (
              <button
                className="button button-primary full"
                onClick={() => setModal(null)}
              >
                <X size={16} /> Close
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
