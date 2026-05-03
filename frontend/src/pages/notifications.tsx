import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { api } from "../lib/api";

interface Notification {
  _id: string;
  type: string;
  title: string;
  content: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
  read: boolean;
  readAt?: string;
  createdAt: string;
}

const typeLabel: Record<string, string> = {
  application_status: "Application",
  deadline_reminder: "Deadline",
  new_match: "Match",
  message: "Message",
  general: "Update",
};

const typeColor: Record<string, string> = {
  application_status: "var(--primary)",
  deadline_reminder: "var(--warning)",
  new_match: "var(--success)",
  message: "#7c3aed",
  general: "var(--gray-600)",
};

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function notificationLink(notification: Notification) {
  if (notification.relatedEntityType === "Application") return "/applications";
  if (notification.relatedEntityType === "Opportunity" && notification.relatedEntityId) {
    return `/opportunities/${notification.relatedEntityId}`;
  }
  return "";
}

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  const loadNotifications = async () => {
    const data = await api.get("/notifications?limit=50");
    setNotifications(data.notifications || []);
    setUnreadCount(data.unreadCount || 0);
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    loadNotifications()
      .catch((err: any) => setError(err.message || "Unable to load notifications."))
      .finally(() => setLoading(false));
  }, [router]);

  const markRead = async (id: string) => {
    setActionLoading(id);
    setError("");
    try {
      await api.patch(`/notifications/${id}/read`);
      await loadNotifications();
    } catch (err: any) {
      setError(err.message || "Unable to mark notification as read.");
    } finally {
      setActionLoading("");
    }
  };

  const markAllRead = async () => {
    setActionLoading("all");
    setError("");
    try {
      await api.patch("/notifications/read-all");
      await loadNotifications();
    } catch (err: any) {
      setError(err.message || "Unable to mark notifications as read.");
    } finally {
      setActionLoading("");
    }
  };

  return (
    <>
      <Head><title>Notifications - ScholarLink NG</title></Head>
      <Navbar />
      <div className="container" style={{ paddingTop: "2rem", paddingBottom: "3rem", maxWidth: 900 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", alignItems: "flex-start" }}>
          <div>
            <h1 className="section-title">Notifications</h1>
            <p className="section-sub">
              {unreadCount > 0 ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}` : "You are all caught up"}
            </p>
          </div>
          <button className="btn btn-outline" onClick={markAllRead} disabled={unreadCount === 0 || actionLoading === "all"}>
            {actionLoading === "all" ? "Updating..." : "Mark All Read"}
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="spinner" />
        ) : notifications.length === 0 ? (
          <div className="empty">
            <h3>No notifications yet</h3>
            <p>Application updates and reminders will appear here.</p>
            <Link href="/opportunities" className="btn btn-primary" style={{ marginTop: "1rem" }}>Browse Opportunities</Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {notifications.map((notification) => {
              const link = notificationLink(notification);
              const color = typeColor[notification.type] || "var(--gray-600)";

              return (
                <div
                  key={notification._id}
                  className="card"
                  style={{
                    borderColor: notification.read ? "var(--gray-200)" : color,
                    background: notification.read ? "#fff" : "#f8fbff",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.45rem" }}>
                        <span style={{
                          padding: "0.25rem 0.65rem",
                          borderRadius: "999px",
                          background: `${color}22`,
                          color,
                          fontSize: "0.75rem",
                          fontWeight: 800,
                        }}>
                          {typeLabel[notification.type] || "Update"}
                        </span>
                        {!notification.read && (
                          <span style={{ fontSize: "0.78rem", color, fontWeight: 800 }}>Unread</span>
                        )}
                        <span style={{ fontSize: "0.78rem", color: "var(--gray-600)" }}>{formatDate(notification.createdAt)}</span>
                      </div>
                      <h2 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: "0.35rem" }}>{notification.title}</h2>
                      <p style={{ color: "var(--gray-700)", fontSize: "0.9rem", lineHeight: 1.55 }}>{notification.content}</p>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "flex-end" }}>
                      {link && <Link href={link} className="btn btn-outline btn-sm">Open</Link>}
                      {!notification.read && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => markRead(notification._id)}
                          disabled={actionLoading === notification._id}
                        >
                          {actionLoading === notification._id ? "Updating..." : "Mark Read"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
