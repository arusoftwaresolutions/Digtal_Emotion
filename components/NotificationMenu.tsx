"use client";

import { useEffect, useState } from "react";
import { authFetch } from "@/lib/supabase/client";
import { Bell, X } from "lucide-react";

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

export default function NotificationMenu({ user }: { user: any }) {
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
    if (!user) return;

    void loadNotifications();
    void loadComplaints();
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
              type="button"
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

  if (!user) return null;

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="notification-menu">
      <button
        type="button"
        className="ye-global-link notification-bell"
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
        <Bell size={16} />
        <span>Notifications</span>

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
              type="button"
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
                    type="button"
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

                    <small>{new Date(n.created_at).toLocaleString()}</small>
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
  );
}
