"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";

type PaymentMethod = {
  name: string;
  instructions: string;
};

type AdminSettings = {
  monthly_price_etb: number;
  yearly_price_etb: number;
  payment_methods: PaymentMethod[] | null;
  premium_photo_limit: number | null;
};

export default function AdminSettings() {
  const router = useRouter();

  const [monthly, setMonthly] = useState("");
  const [yearly, setYearly] = useState("");
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [limit, setLimit] = useState("12");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const { data, error } = await supabaseBrowser().auth.getUser();

        if (error || !data.user) {
          router.replace("/login");
          return;
        }

        await load(active);
      } catch {
        if (active) {
          setMessage("Unable to verify your account.");
          setLoading(false);
        }
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, [router]);

  async function load(active = true) {
    try {
      const response = await authFetch("/api/admin/settings", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load settings.");
      }

      const settings = data.settings as AdminSettings;

      if (!active) return;

      setMonthly(String(settings.monthly_price_etb ?? ""));
      setYearly(String(settings.yearly_price_etb ?? ""));
      setMethods(
        Array.isArray(settings.payment_methods) ? settings.payment_methods : [],
      );
      setLimit(String(settings.premium_photo_limit ?? 12));
    } catch (error) {
      if (active) {
        setMessage(
          error instanceof Error
            ? error.message
            : "Unable to load platform settings.",
        );
      }
    } finally {
      if (active) setLoading(false);
    }
  }

  async function save() {
    const monthlyPrice = Number(monthly);
    const yearlyPrice = Number(yearly);
    const photoLimit = Number(limit);

    if (
      monthly.trim() === "" ||
      yearly.trim() === "" ||
      !Number.isFinite(monthlyPrice) ||
      !Number.isFinite(yearlyPrice) ||
      monthlyPrice < 0 ||
      yearlyPrice < 0
    ) {
      setMessage("Enter valid monthly and yearly prices.");
      return;
    }

    if (!Number.isInteger(photoLimit) || photoLimit < 1 || photoLimit > 12) {
      setMessage("Premium photo limit must be between 1 and 12.");
      return;
    }

    if (methods.length > 12) {
      setMessage("You can configure a maximum of 12 payment methods.");
      return;
    }

    for (const method of methods) {
      if (
        !method.name.trim() ||
        !method.instructions.trim() ||
        method.name.length > 60 ||
        method.instructions.length > 500
      ) {
        setMessage(
          "Each payment method needs a name and instructions. Names must be 60 characters or fewer, and instructions 500 characters or fewer.",
        );
        return;
      }
    }

    setBusy(true);
    setMessage("");

    try {
      const response = await authFetch("/api/admin/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          monthly_price_etb: monthlyPrice,
          yearly_price_etb: yearlyPrice,
          payment_methods: methods,
          premium_photo_limit: photoLimit,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save settings.");
      }

      const settings = data.settings as AdminSettings;

      setMonthly(String(settings.monthly_price_etb ?? ""));
      setYearly(String(settings.yearly_price_etb ?? ""));
      setMethods(
        Array.isArray(settings.payment_methods) ? settings.payment_methods : [],
      );
      setLimit(String(settings.premium_photo_limit ?? 12));

      setMessage("Platform settings saved successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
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

        {loading ? (
          <p className="notice-text">Loading platform settings…</p>
        ) : (
          <>
            <div className="editor-grid">
              <div className="editor-section">
                <label>Monthly price (ETB)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={monthly}
                  onChange={(e) => setMonthly(e.target.value)}
                />
              </div>

              <div className="editor-section">
                <label>Yearly price (ETB)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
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
                step="1"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
              />
            </div>

            <div className="editor-section">
              <div className="label-line">
                <label>Payment methods and instructions</label>

                <button
                  type="button"
                  className="button button-secondary"
                  disabled={methods.length >= 12}
                  onClick={() =>
                    setMethods([...methods, { name: "", instructions: "" }])
                  }
                >
                  Add method
                </button>
              </div>

              {methods.map((method, index) => (
                <div className="payment-method" key={index}>
                  <label>Method name</label>

                  <input
                    maxLength={60}
                    value={method.name}
                    onChange={(e) =>
                      setMethods((current) =>
                        current.map((item, i) =>
                          i === index
                            ? { ...item, name: e.target.value }
                            : item,
                        ),
                      )
                    }
                  />

                  <label>Instructions shown to users</label>

                  <textarea
                    rows={3}
                    maxLength={500}
                    value={method.instructions}
                    onChange={(e) =>
                      setMethods((current) =>
                        current.map((item, i) =>
                          i === index
                            ? {
                                ...item,
                                instructions: e.target.value,
                              }
                            : item,
                        ),
                      )
                    }
                  />

                  <button
                    type="button"
                    className="quiet-button danger-text"
                    onClick={() =>
                      setMethods((current) =>
                        current.filter((_, i) => i !== index),
                      )
                    }
                  >
                    Remove method
                  </button>
                </div>
              ))}

              {methods.length === 0 && (
                <p className="notice-text">
                  No payment methods configured. Add at least one method before
                  users can submit payment requests.
                </p>
              )}
            </div>

            <button
              type="button"
              className="button button-primary"
              disabled={busy}
              onClick={save}
            >
              {busy ? "Saving…" : "Save platform settings"}
            </button>
          </>
        )}

        {message && <p className="notice-text">{message}</p>}
      </section>
    </main>
  );
}
