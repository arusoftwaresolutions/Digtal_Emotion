"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Check, X, ShieldCheck, RefreshCw, ExternalLink } from "lucide-react";

type PaymentRequest = {
  id: string;
  email: string;
  plan: string;
  payerName: string;
  status: string;
  createdAt: string;
  receiptUrl: string | null;
};

export default function Admin() {
  const [items, setItems] = useState<PaymentRequest[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const router = useRouter();

  async function load() {
    try {
      setError("");
      const r = await authFetch("/api/admin/payments");
      const d = await r.json();

      if (!r.ok) throw new Error(d.error || "Could not load requests.");
      setItems(d.requests || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load review queue.");
    }
  }

  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      const { data, error } = await supabaseBrowser().auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      await load();
    };

    void checkAuth();

    return () => {
      active = false;
    };
  }, [router]);

  async function decide(id: string, decision: "approve" | "reject") {
    setBusy(id);
    setError("");

    try {
      const r = await authFetch("/api/admin/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, decision }),
      });

      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Review failed.");

      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Review failed.");
    } finally {
      setBusy("");
    }
  }

  return (
    <main className="dashboard-page">
      <header className="dash-nav">
        <Link href="/" className="brand">
          yelebe<span>♥</span>
        </Link>
        <span>
          <ShieldCheck size={16} /> Admin review
        </span>
      </header>

      <section className="dash-content">
        <div className="dash-heading">
          <div>
            <div className="eyebrow">OPERATIONS</div>
            <h1>
              Payment <em>requests.</em>
            </h1>
            <p>Check the receipt before approving a payment.</p>
          </div>

          <button className="button button-secondary" onClick={load}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="dash-bottom admin-links">
          <Link href="/admin/experiences">Experiences</Link>
          <Link href="/admin/reports">Reports</Link>
          <Link href="/admin/users">Users</Link>
          <Link href="/admin/settings">Pricing & payment settings</Link>
        </div>

        <div className="experience-list">
          {items.map((x) => (
            <article className="experience-row admin-row" key={x.id}>
              <div className="experience-meta">
                <h3>{x.email}</h3>
                <p>
                  {x.plan} · {x.payerName}
                </p>
                <p>Submitted: {new Date(x.createdAt).toLocaleString()}</p>

                {x.receiptUrl ? (
                  <div className="payment-receipt">
                    <a
                      href={x.receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={x.receiptUrl}
                        alt={`Payment receipt from ${x.email}`}
                        style={{
                          display: "block",
                          width: "min(100%, 320px)",
                          maxHeight: "360px",
                          objectFit: "contain",
                          marginTop: "12px",
                          borderRadius: "12px",
                          border: "1px solid #ddd",
                          background: "#fff",
                        }}
                      />
                      <span>
                        <ExternalLink size={14} /> Open full receipt
                      </span>
                    </a>
                  </div>
                ) : (
                  <p className="error-text">No receipt image available.</p>
                )}
              </div>

              <span className={`status status-${x.status}`}>{x.status}</span>

              {x.status === "pending" && (
                <>
                  <button
                    className="button button-secondary"
                    disabled={!!busy}
                    onClick={() => decide(x.id, "reject")}
                  >
                    <X size={14} /> Reject
                  </button>

                  <button
                    className="button button-primary"
                    disabled={!!busy || !x.receiptUrl}
                    onClick={() => decide(x.id, "approve")}
                  >
                    <Check size={14} /> Approve
                  </button>
                </>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
