"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authFetch, supabaseBrowser } from "@/lib/supabase/client";
import {
  Plus,
  ArrowUpRight,
  Clock,
  ExternalLink,
  LogOut,
  Trash2,
  Bell,
} from "lucide-react";
type Item = {
  id: string;
  title: string;
  occasion: string;
  status: string;
  slug?: string;
  expires_at?: string;
  created_at?: string;
};
type Notification = {
  id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};
type RejectedPayment = {
  id: string;
  requested_plan: string;
  review_notes: string;
  reviewed_at: string | null;
  created_at: string;
};

type Complaint = {
  id: string;
  payment_request_id: string;
  message: string;
  status: "open" | "resolved";
  admin_response: string | null;
  created_at: string;
};
export default function Dashboard() {
  const [user, setUser] = useState<any>(null),
    [items, setItems] = useState<Item[]>([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [rejectedPayments, setRejectedPayments] = useState<RejectedPayment[]>(
    [],
  );
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [complaintMessages, setComplaintMessages] = useState<
    Record<string, string>
  >({});
  const [complaintLoading, setComplaintLoading] = useState<string | null>(null);
  const [complaintError, setComplaintError] = useState("");
  const [complaintSuccess, setComplaintSuccess] = useState("");
  const router = useRouter();
  useEffect(() => {
    supabaseBrowser()
      .auth.getUser()
      .then(({ data }) => {
        if (!data.user) router.replace("/login");
        else setUser(data.user);
      });
    const {
      data: { subscription },
    } = supabaseBrowser().auth.onAuthStateChange((_e, s) => {
      if (!s) router.replace("/login");
      else setUser(s.user);
    });
    return () => subscription.unsubscribe();
  }, [router]);
  async function load() {
    try {
      const r = await authFetch("/api/experiences");
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setItems(d.experiences || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load experiences.");
    } finally {
      setLoading(false);
    }
  }
  async function loadNotifications() {
    try {
      const r = await authFetch("/api/notifications");
      const d = await r.json();

      if (!r.ok) throw new Error(d.error);

      setNotifications(d.notifications || []);
    } catch (e) {
      console.error("Could not load notifications:", e);
    }
  }

  async function markAsRead(id: string) {
    try {
      const r = await authFetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!r.ok) throw new Error("Could not mark notification as read.");

      setNotifications((current) =>
        current.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
      );
    } catch (e) {
      console.error(e);
    }
  }
  async function loadComplaints() {
    try {
      const r = await authFetch("/api/payment-complaints");
      const d = await r.json();

      if (!r.ok) throw new Error(d.error);

      setComplaints(d.complaints || []);
      setRejectedPayments(d.rejectedPayments || []);
    } catch (e) {
      console.error("Could not load complaints:", e);
    }
  }

  async function submitComplaint(paymentRequestId: string) {
    const message = (complaintMessages[paymentRequestId] || "").trim();

    if (message.length < 10) {
      setComplaintError(
        "Please explain your complaint in at least 10 characters.",
      );
      return;
    }

    setComplaintLoading(paymentRequestId);
    setComplaintError("");
    setComplaintSuccess("");

    try {
      const r = await authFetch("/api/payment-complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentRequestId, message }),
      });

      const d = await r.json();

      if (!r.ok) throw new Error(d.error || "Could not submit complaint.");

      setComplaintMessages((current) => ({
        ...current,
        [paymentRequestId]: "",
      }));

      setComplaintSuccess("Your complaint was submitted successfully.");
      await loadComplaints();
    } catch (e) {
      setComplaintError(
        e instanceof Error ? e.message : "Could not submit complaint.",
      );
    } finally {
      setComplaintLoading(null);
    }
  }
  useEffect(() => {
    if (user) {
      void load();
      void loadNotifications();
      void loadComplaints();
    }
  }, [user]);
  async function logout() {
    await supabaseBrowser().auth.signOut();
    router.push("/");
  }
  async function remove(id: string) {
    if (!confirm("Delete this experience?")) return;
    const r = await authFetch(`/api/experiences/${id}`, { method: "DELETE" });
    if (r.ok) await load();
    else setError("Could not delete experience.");
  }
  return (
    <main className="dashboard-page">
      <header className="dash-nav">
        <Link href="/" className="brand">
          yelebe<span>♥</span>
        </Link>
        <div>
          <span className="user-email">{user?.email || ""}</span>
          <button className="quiet-button" onClick={logout}>
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </header>
      <section className="dash-content">
        <div
          style={{
            marginBottom: "32px",
            padding: "22px",
            borderRadius: "18px",
            border: "1px solid rgba(150,150,150,0.2)",
            background: "rgba(255,255,255,0.04)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <h2 style={{ display: "flex", alignItems: "center", gap: "9px" }}>
              <Bell size={19} />
              Notifications
            </h2>

            <span>{notifications.filter((n) => !n.is_read).length} unread</span>
          </div>

          {!notifications.length ? (
            <p>You don't have any notifications yet.</p>
          ) : (
            <div style={{ display: "grid", gap: "12px" }}>
              {notifications.map((n) => (
                <article
                  key={n.id}
                  style={{
                    padding: "15px",
                    borderRadius: "12px",
                    background: n.is_read
                      ? "rgba(150,150,150,0.05)"
                      : "rgba(212,148,58,0.10)",
                    border: "1px solid rgba(150,150,150,0.15)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <strong>{n.title}</strong>

                    {!n.is_read && (
                      <span style={{ color: "#D4943A", fontSize: "12px" }}>
                        NEW
                      </span>
                    )}
                  </div>

                  <p style={{ margin: "9px 0", lineHeight: 1.6 }}>
                    {n.message}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <small>{new Date(n.created_at).toLocaleString()}</small>

                    {!n.is_read && (
                      <button
                        className="quiet-button"
                        onClick={() => markAsRead(n.id)}
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
        <div style={{ marginBottom: "32px" }}>
          <h2>Payment complaints</h2>
          <p>Questions or concerns about a rejected Premium payment?</p>

          {complaintError && <p className="error-text">{complaintError}</p>}

          {complaintSuccess && <p>{complaintSuccess}</p>}

          {rejectedPayments.length === 0 ? (
            <p>You have no rejected payment requests.</p>
          ) : (
            <div style={{ display: "grid", gap: "18px" }}>
              {rejectedPayments.map((payment) => {
                const complaint = complaints.find(
                  (c) => c.payment_request_id === payment.id,
                );

                return (
                  <article
                    key={payment.id}
                    style={{
                      padding: "20px",
                      border: "1px solid rgba(150,150,150,0.2)",
                      borderRadius: "16px",
                    }}
                  >
                    <strong>
                      {payment.requested_plan === "premium_yearly"
                        ? "Yearly Premium"
                        : "Monthly Premium"}
                    </strong>

                    <p>
                      Rejection reason:{" "}
                      {payment.review_notes || "No reason provided."}
                    </p>

                    {complaint ? (
                      <div>
                        <p>
                          Complaint status: <strong>{complaint.status}</strong>
                        </p>

                        <p>Your complaint: {complaint.message}</p>

                        {complaint.admin_response && (
                          <div>
                            <strong>Admin response</strong>
                            <p>{complaint.admin_response}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div style={{ marginTop: "14px" }}>
                        <textarea
                          value={complaintMessages[payment.id] || ""}
                          onChange={(e) =>
                            setComplaintMessages((current) => ({
                              ...current,
                              [payment.id]: e.target.value,
                            }))
                          }
                          placeholder="Explain why you believe this payment decision should be reviewed..."
                          maxLength={2000}
                          rows={4}
                          style={{
                            width: "100%",
                            padding: "12px",
                            borderRadius: "10px",
                            resize: "vertical",
                          }}
                        />

                        <button
                          className="button button-primary"
                          disabled={complaintLoading === payment.id}
                          onClick={() => submitComplaint(payment.id)}
                          style={{ marginTop: "10px" }}
                        >
                          {complaintLoading === payment.id
                            ? "Submitting..."
                            : "Submit complaint"}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
        <div className="dash-heading">
          <div>
            <div className="eyebrow">YOUR CREATIVE SPACE</div>
            <h1>
              Your little <em>worlds.</em>
            </h1>
            <p>Every feeling you've turned into something beautiful.</p>
          </div>
          <Link className="button button-primary" href="/create">
            <Plus size={17} /> Create a moment
          </Link>
        </div>
        {error && <p className="error-text">{error}</p>}
        {loading ? (
          <div className="loading-screen">Loading your worlds…</div>
        ) : !items.length ? (
          <div className="empty-state">
            <div>✿</div>
            <h2>Your first moment starts here.</h2>
            <p>Create something thoughtful for someone who matters.</p>
            <Link className="button button-primary" href="/create">
              Create your first moment <ArrowUpRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="experience-list">
            {items.map((item) => (
              <article className="experience-row" key={item.id}>
                <div className={`occasion-icon ${item.occasion}`}>✧</div>
                <div className="experience-meta">
                  <h3>{item.title}</h3>
                  <p>
                    {item.occasion} · Created{" "}
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString()
                      : ""}
                  </p>
                </div>
                <span className={`status status-${item.status}`}>
                  {item.status}
                </span>
                {item.status === "published" && item.slug ? (
                  <Link
                    className="icon-link"
                    href={`/e/${item.slug}`}
                    target="_blank"
                  >
                    <ExternalLink size={17} />
                  </Link>
                ) : (
                  <Link className="icon-link" href={`/create?id=${item.id}`}>
                    <ArrowUpRight size={18} />
                  </Link>
                )}
                {item.expires_at && (
                  <span className="expires">
                    <Clock size={13} />
                    {new Date(item.expires_at).toLocaleDateString()}
                  </span>
                )}
                <button
                  className="icon-link"
                  aria-label="Delete experience"
                  onClick={() => remove(item.id)}
                >
                  <Trash2 size={16} />
                </button>
              </article>
            ))}
          </div>
        )}
        <div className="dash-bottom">
          <Link href="/pricing">Explore Premium</Link>
          <Link href="/account">Account settings</Link>
          <Link href="/support">Help & support</Link>
        </div>
      </section>
    </main>
  );
}
