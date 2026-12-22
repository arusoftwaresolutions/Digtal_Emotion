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
  X,
  Home,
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
  payment_request_id?: string | null;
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
  const [user, setUser] = useState<any>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [rejectedPayments, setRejectedPayments] = useState<RejectedPayment[]>(
    [],
  );
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const [complaintMessages, setComplaintMessages] = useState<
    Record<string, string>
  >({});
  const [complaintLoading, setComplaintLoading] = useState<string | null>(null);
  const [complaintErrors, setComplaintErrors] = useState<
    Record<string, string>
  >({});
  const [complaintSuccess, setComplaintSuccess] = useState<
    Record<string, string>
  >({});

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
    } = supabaseBrowser().auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/login");
      else setUser(session.user);
    });

    return () => subscription.unsubscribe();
  }, [router]);

  async function load() {
    try {
      const r = await authFetch("/api/experiences");
      const d = await r.json();

      if (!r.ok) throw new Error(d.error || "Could not load experiences.");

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

      if (!r.ok) throw new Error(d.error || "Could not load notifications.");

      setNotifications(d.notifications || []);
    } catch (e) {
      console.error("Could not load notifications:", e);
    }
  }

  async function loadComplaints() {
    try {
      const r = await authFetch("/api/payment-complaints");
      const d = await r.json();

      if (!r.ok)
        throw new Error(d.error || "Could not load payment complaints.");

      setComplaints(d.complaints || []);
      setRejectedPayments(d.rejectedPayments || []);
    } catch (e) {
      console.error("Could not load complaints:", e);
    }
  }

  useEffect(() => {
    if (user) {
      void load();
      void loadNotifications();
      void loadComplaints();

      // Automatically open the existing notification dropdown
      // when navigation arrives at /dashboard#notifications.
      if (window.location.hash === "#notifications") {
        setNotificationOpen(true);
      }
    }
  }, [user]);

  // Also handle clicking Notifications while already on the dashboard.
  useEffect(() => {
    if (!user) return;

    function handleNotificationHash() {
      if (window.location.hash === "#notifications") {
        setNotificationOpen(true);
        void loadNotifications();
        void loadComplaints();
      }
    }

    window.addEventListener("hashchange", handleNotificationHash);

    return () => {
      window.removeEventListener("hashchange", handleNotificationHash);
    };
  }, [user]);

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

  async function submitComplaint(paymentRequestId: string) {
    const message = (complaintMessages[paymentRequestId] || "").trim();

    if (message.length < 10) {
      setComplaintErrors((current) => ({
        ...current,
        [paymentRequestId]:
          "Please explain your complaint in at least 10 characters.",
      }));
      return;
    }

    setComplaintLoading(paymentRequestId);
    setComplaintErrors((current) => ({ ...current, [paymentRequestId]: "" }));
    setComplaintSuccess((current) => ({ ...current, [paymentRequestId]: "" }));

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

      setComplaintSuccess((current) => ({
        ...current,
        [paymentRequestId]: "Your complaint was submitted successfully.",
      }));

      await loadComplaints();
      await loadNotifications();
    } catch (e) {
      setComplaintErrors((current) => ({
        ...current,
        [paymentRequestId]:
          e instanceof Error ? e.message : "Could not submit complaint.",
      }));
    } finally {
      setComplaintLoading(null);
    }
  }

  async function logout() {
    await supabaseBrowser().auth.signOut();
    router.push("/");
  }

  async function remove(id: string) {
    if (!confirm("Delete this experience?")) return;

    const r = await authFetch(`/api/experiences/${id}`, {
      method: "DELETE",
    });

    if (r.ok) await load();
    else setError("Could not delete experience.");
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  function renderComplaint(paymentRequestId: string) {
    const payment = rejectedPayments.find((p) => p.id === paymentRequestId);

    if (!payment) return null;

    const complaint = complaints.find(
      (c) => c.payment_request_id === paymentRequestId,
    );

    return (
      <div className="notification-complaint">
        <p className="notification-rejection">
          <strong>Rejection reason:</strong>{" "}
          {payment.review_notes || "No reason provided."}
        </p>

        {complaint ? (
          <div className="complaint-details">
            <p>
              <strong>Your complaint</strong>
            </p>
            <p>{complaint.message}</p>

            <p className="complaint-status">
              Complaint status: <strong>{complaint.status}</strong>
            </p>

            {complaint.admin_response && (
              <div className="admin-response">
                <strong>Admin response</strong>
                <p>{complaint.admin_response}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="complaint-form">
            <textarea
              value={complaintMessages[paymentRequestId] || ""}
              onChange={(e) =>
                setComplaintMessages((current) => ({
                  ...current,
                  [paymentRequestId]: e.target.value,
                }))
              }
              placeholder="Explain why you believe this payment decision should be reviewed..."
              maxLength={2000}
              rows={3}
            />

            {complaintErrors[paymentRequestId] && (
              <p className="error-text">{complaintErrors[paymentRequestId]}</p>
            )}

            {complaintSuccess[paymentRequestId] && (
              <p className="success-text">
                {complaintSuccess[paymentRequestId]}
              </p>
            )}

            <button
              className="button button-primary"
              disabled={complaintLoading === paymentRequestId}
              onClick={() => submitComplaint(paymentRequestId)}
            >
              {complaintLoading === paymentRequestId
                ? "Submitting..."
                : "Submit complaint"}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <main className="dashboard-page">
      <header className="dash-nav">
        <Link href="/" className="brand">
          yelebe<span>♥</span>
        </Link>

        <div className="dash-nav-actions">
          <span className="user-email">{user?.email || ""}</span>

          <Link href="/" className="quiet-button">
            <Home size={15} />
            Home
          </Link>

          <div className="notification-menu">
            <button
              className="notification-bell"
              aria-label="Notifications"
              aria-expanded={notificationOpen}
              onClick={() => {
                const next = !notificationOpen;
                setNotificationOpen(next);

                if (next) {
                  void loadNotifications();
                  void loadComplaints();
                }
              }}
            >
              <Bell size={20} />

              {unreadCount > 0 && (
                <span className="notification-badge">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {notificationOpen && (
              <div className="notification-dropdown">
                <div className="notification-dropdown-header">
                  <div>
                    <strong>Notifications</strong>
                    <small>{unreadCount} unread</small>
                  </div>

                  <button
                    className="notification-close"
                    aria-label="Close notifications"
                    onClick={() => setNotificationOpen(false)}
                  >
                    <X size={18} />
                  </button>
                </div>

                {!notifications.length ? (
                  <div className="notification-empty">
                    <Bell size={25} />
                    <p>You're all caught up.</p>
                  </div>
                ) : (
                  <div className="notification-list">
                    {notifications.map((n) => (
                      <article
                        key={n.id}
                        className={`notification-item ${
                          n.is_read ? "read" : "unread"
                        }`}
                      >
                        <button
                          className="notification-content"
                          onClick={() => {
                            if (!n.is_read) void markAsRead(n.id);
                          }}
                        >
                          <div className="notification-item-heading">
                            <strong>{n.title}</strong>
                            {!n.is_read && <span>NEW</span>}
                          </div>

                          <p>{n.message}</p>

                          <small>
                            {new Date(n.created_at).toLocaleString()}
                          </small>
                        </button>

                        {n.type === "payment_review" &&
                          n.payment_request_id &&
                          renderComplaint(n.payment_request_id)}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button className="quiet-button" onClick={logout}>
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </header>

      <section className="dash-content">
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
