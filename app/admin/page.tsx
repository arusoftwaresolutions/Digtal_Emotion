"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  Check,
  X,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  MessageSquare,
  Send,
  Trash2,
} from "lucide-react";

type PaymentRequest = {
  id: string;
  email: string;
  plan: string;
  payerName: string;
  status: string;
  createdAt: string;
  receiptUrl: string | null;
  reviewNotes?: string;
};

type Complaint = {
  id: string;
  payment_request_id: string;
  user_id: string;
  email: string;
  plan: string;
  payerName: string;
  message: string;
  status: "open" | "resolved";
  admin_response: string | null;
  created_at: string;
  reviewed_at: string | null;
};

export default function Admin() {
  const [items, setItems] = useState<PaymentRequest[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  async function load() {
    try {
      setError("");

      const [paymentResponse, complaintResponse] = await Promise.all([
        authFetch("/api/admin/payments", {
          cache: "no-store",
        }),
        authFetch("/api/admin/payment-complaints", {
          cache: "no-store",
        }),
      ]);

      const paymentData = await paymentResponse.json();
      const complaintData = await complaintResponse.json();

      if (!paymentResponse.ok) {
        throw new Error(
          paymentData.error || "Could not load payment requests.",
        );
      }

      if (!complaintResponse.ok) {
        throw new Error(complaintData.error || "Could not load complaints.");
      }

      setItems(paymentData.requests || []);
      setComplaints(complaintData.complaints || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load admin data.");
    }
  }

  async function refreshData() {
    if (refreshing || busy) return;

    setRefreshing(true);

    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }

  // DELETE APPROVED PAYMENT REQUEST
  async function deletePayment(id: string) {
    if (!confirm("Delete this approved Premium payment request permanently?")) {
      return;
    }

    setBusy(id);
    setError("");
    setSuccess("");

    try {
      const r = await authFetch("/api/admin/payments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || "Could not delete payment.");
      }

      setSuccess("Approved payment request deleted.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete payment.");
    } finally {
      setBusy("");
    }
  }

  // DELETE CUSTOMER COMPLAINT AND ADMIN RESPONSE
  async function deleteComplaint(id: string) {
    if (
      !confirm(
        "Delete this complaint and its saved admin response permanently?",
      )
    ) {
      return;
    }

    setBusy(id);
    setError("");
    setSuccess("");

    try {
      const r = await authFetch("/api/admin/payment-complaints", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || "Could not delete complaint.");
      }

      setSuccess("Complaint and admin response deleted.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete complaint.");
    } finally {
      setBusy("");
    }
  }

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      const { data, error } = await supabaseBrowser().auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      await load();
    }

    void checkAuth();

    return () => {
      active = false;
    };
  }, [router]);

  async function decide(id: string, decision: "approve" | "reject") {
    const reviewNotes = (notes[id] || "").trim();

    if (decision === "reject" && reviewNotes.length < 5) {
      setError("Please provide a rejection reason of at least 5 characters.");
      return;
    }

    const payment = items.find((x) => x.id === id);
    const isReapproval = payment?.status === "rejected";

    if (
      decision === "approve" &&
      !confirm(
        isReapproval
          ? "Reapprove this rejected payment and activate Premium?"
          : "Approve this payment and activate Premium?",
      )
    ) {
      return;
    }

    setBusy(id);
    setError("");
    setSuccess("");

    try {
      const r = await authFetch("/api/admin/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          decision,
          notes: reviewNotes,
        }),
      });

      const d = await r.json();

      if (!r.ok) throw new Error(d.error || "Review failed.");

      if (decision === "approve") {
        setSuccess(
          d.receiptDeleted === false
            ? "Payment approved and Premium activated, but receipt cleanup failed. Check server logs."
            : isReapproval
              ? "Payment reapproved and Premium activated."
              : "Payment approved and Premium activated.",
        );
      } else {
        setSuccess(
          d.notificationCreated === false
            ? "Payment rejected, but the user notification could not be created."
            : "Payment rejected and review reason saved.",
        );
      }

      setNotes((current) => ({ ...current, [id]: "" }));
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Review failed.");
    } finally {
      setBusy("");
    }
  }

  async function resolveComplaint(id: string) {
    const response = (responses[id] || "").trim();

    if (response.length < 5) {
      setError("Please enter a response of at least 5 characters.");
      return;
    }

    setBusy(id);
    setError("");
    setSuccess("");

    try {
      const r = await authFetch("/api/admin/payment-complaints", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, response }),
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || "Could not resolve complaint.");
      }

      setSuccess(
        d.notificationCreated === false
          ? "Complaint resolved, but the user notification could not be created."
          : "Complaint resolved. The user has been notified.",
      );

      setResponses((current) => ({
        ...current,
        [id]: "",
      }));

      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not resolve complaint.");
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
              Admin <em>center.</em>
            </h1>
            <p>Manage payments and respond to customer complaints.</p>
          </div>

          <button
            type="button"
            className="button button-secondary"
            onClick={() => void refreshData()}
            disabled={!!busy || refreshing}
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {error && <p className="error-text">{error}</p>}
        {success && <p className="success-text">{success}</p>}

        <div className="dash-bottom admin-links">
          <Link href="/admin/experiences">Experiences</Link>
          <Link href="/admin/reports">Reports</Link>
          <Link href="/admin/users">Users</Link>
          <Link href="/admin/settings">Pricing &amp; payment settings</Link>
          <Link href="/admin/coupons">Premium coupons</Link>
        </div>

        {/* PAYMENT REQUESTS */}

        <div style={{ marginTop: "30px" }}>
          <h2>Payment requests</h2>
          <p>Check receipts before approving or rejecting payments.</p>

          {!items.length ? (
            <p>No payment requests found.</p>
          ) : (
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
                      <p className="muted-text">
                        {x.status === "approved"
                          ? "Receipt deleted after approval."
                          : "No receipt image available."}
                      </p>
                    )}

                    {["pending", "rejected"].includes(x.status) && (
                      <textarea
                        value={notes[x.id] || ""}
                        onChange={(e) =>
                          setNotes((current) => ({
                            ...current,
                            [x.id]: e.target.value,
                          }))
                        }
                        placeholder="Review note (required when rejecting)..."
                        maxLength={500}
                        rows={2}
                        style={{
                          display: "block",
                          width: "100%",
                          maxWidth: "500px",
                          marginTop: "14px",
                          padding: "12px",
                          borderRadius: "10px",
                        }}
                      />
                    )}

                    {x.status === "rejected" && x.reviewNotes && (
                      <p>Rejection reason: {x.reviewNotes}</p>
                    )}
                  </div>

                  <span className={`status status-${x.status}`}>
                    {x.status}
                  </span>

                  {["pending", "rejected"].includes(x.status) && (
                    <>
                      {x.status === "pending" && (
                        <button
                          className="button button-secondary"
                          disabled={!!busy}
                          onClick={() => decide(x.id, "reject")}
                        >
                          <X size={14} /> Reject
                        </button>
                      )}

                      <button
                        className="button button-primary"
                        disabled={
                          !!busy || (x.status === "pending" && !x.receiptUrl)
                        }
                        onClick={() => decide(x.id, "approve")}
                      >
                        <Check size={14} />
                        {x.status === "rejected" ? "Reapprove" : "Approve"}
                      </button>
                    </>
                  )}

                  {/* C. DELETE APPROVED PAYMENT */}
                  {x.status === "approved" && (
                    <button
                      className="quiet-button danger-text"
                      disabled={!!busy}
                      onClick={() => deletePayment(x.id)}
                      title="Delete reviewed payment request"
                    >
                      <Trash2 size={15} />
                      {busy === x.id ? "Deleting..." : "Delete"}
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>

        {/* CUSTOMER COMPLAINTS */}

        <div style={{ marginTop: "55px" }}>
          <div className="eyebrow">CUSTOMER SUPPORT</div>
          <h2>
            Payment <em>complaints.</em>
          </h2>
          <p>Review customer complaints and send a response.</p>

          {!complaints.length ? (
            <p>No complaints have been submitted.</p>
          ) : (
            <div className="experience-list">
              {complaints.map((c) => (
                <article
                  className="experience-row admin-row"
                  key={c.id}
                  style={{
                    display: "block",
                    padding: "22px",
                    marginTop: "15px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <h3>{c.email}</h3>
                      <p>
                        {c.plan} · {c.payerName}
                      </p>
                      <small>
                        Submitted: {new Date(c.created_at).toLocaleString()}
                      </small>
                    </div>

                    <span className={`status status-${c.status}`}>
                      {c.status}
                    </span>
                  </div>

                  <div style={{ marginTop: "18px" }}>
                    <strong>
                      <MessageSquare size={15} /> Customer complaint
                    </strong>
                    <p style={{ lineHeight: 1.7 }}>{c.message}</p>
                  </div>

                  {c.status === "resolved" ? (
                    <div style={{ marginTop: "15px" }}>
                      <strong>Admin response</strong>
                      <p>{c.admin_response}</p>
                      {c.reviewed_at && (
                        <small>
                          Responded: {new Date(c.reviewed_at).toLocaleString()}
                        </small>
                      )}
                    </div>
                  ) : (
                    <div style={{ marginTop: "18px" }}>
                      <textarea
                        value={responses[c.id] || ""}
                        onChange={(e) =>
                          setResponses((current) => ({
                            ...current,
                            [c.id]: e.target.value,
                          }))
                        }
                        placeholder="Write your response to this complaint..."
                        maxLength={2000}
                        rows={4}
                        style={{
                          display: "block",
                          width: "100%",
                          padding: "12px",
                          borderRadius: "10px",
                        }}
                      />

                      <button
                        className="button button-primary"
                        disabled={!!busy}
                        onClick={() => resolveComplaint(c.id)}
                        style={{ marginTop: "12px" }}
                      >
                        <Send size={15} />
                        {busy === c.id ? "Sending..." : "Send response"}
                      </button>
                    </div>
                  )}

                  {/* D. DELETE OPEN OR RESOLVED COMPLAINT */}
                  <button
                    className="quiet-button danger-text"
                    disabled={!!busy}
                    onClick={() => deleteComplaint(c.id)}
                    style={{ marginTop: "18px" }}
                  >
                    <Trash2 size={15} />
                    {busy === c.id ? "Deleting..." : "Delete complaint"}
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
