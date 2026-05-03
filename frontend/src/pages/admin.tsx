import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { api } from "../lib/api";

interface ProviderSummary {
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

interface Opportunity {
  _id: string;
  title: string;
  description: string;
  category: string;
  providerName: string;
  providerId?: string | ProviderSummary;
  status: "draft" | "published" | "closed" | "archived";
  isVerified?: boolean;
  applicationCount?: number;
  deadlines?: { applicationDeadline?: string };
  createdAt?: string;
}

const statuses = ["draft", "published", "closed", "archived", "all"];
const statusColors: Record<string, string> = {
  draft: "var(--warning)",
  published: "var(--success)",
  closed: "var(--gray-600)",
  archived: "var(--gray-700)",
};

function providerEmail(provider?: string | ProviderSummary) {
  if (!provider || typeof provider === "string") return "";
  return provider.email || "";
}

function formatDate(value?: string) {
  if (!value) return "No deadline";
  return new Date(value).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminPage() {
  const router = useRouter();
  const [status, setStatus] = useState("draft");
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOpportunities = async (selectedStatus = status) => {
    const data = await api.get(`/opportunities/admin/review?status=${selectedStatus}`);
    setOpportunities(data);
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    const stored = localStorage.getItem("user");
    if (!token || !stored) {
      router.push("/login");
      return;
    }

    const parsed = JSON.parse(stored);
    if (parsed.role !== "admin") {
      setLoading(false);
      return;
    }

    loadOpportunities("draft")
      .catch((err: any) => setError(err.message || "Unable to load review queue."))
      .finally(() => setLoading(false));
  }, [router]);

  const handleStatusChange = async (nextStatus: string) => {
    setStatus(nextStatus);
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await loadOpportunities(nextStatus);
    } catch (err: any) {
      setError(err.message || "Unable to load opportunities.");
    } finally {
      setLoading(false);
    }
  };

  const publishOpportunity = async (id: string) => {
    setActionId(id);
    setError("");
    setSuccess("");
    try {
      await api.patch(`/opportunities/${id}/publish`);
      await loadOpportunities();
      setSuccess("Opportunity published and verified.");
    } catch (err: any) {
      setError(err.message || "Unable to publish opportunity.");
    } finally {
      setActionId("");
    }
  };

  const deleteOpportunity = async (id: string) => {
    if (!window.confirm("Delete this opportunity?")) return;
    setActionId(id);
    setError("");
    setSuccess("");
    try {
      await api.delete(`/opportunities/${id}`);
      await loadOpportunities();
      setSuccess("Opportunity deleted.");
    } catch (err: any) {
      setError(err.message || "Unable to delete opportunity.");
    } finally {
      setActionId("");
    }
  };

  const storedUser = typeof window !== "undefined" ? localStorage.getItem("user") : null;
  const isAdmin = storedUser ? JSON.parse(storedUser).role === "admin" : false;

  if (loading) return (<><Navbar /><div className="spinner" /></>);

  if (!isAdmin) {
    return (
      <>
        <Head><title>Admin Review - ScholarLink NG</title></Head>
        <Navbar />
        <div className="container">
          <div className="empty">
            <h3>Admin access required</h3>
            <p>Sign in with an admin account to review submitted opportunities.</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head><title>Admin Review - ScholarLink NG</title></Head>
      <Navbar />
      <div className="container" style={{ paddingTop: "2rem", paddingBottom: "3rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", alignItems: "flex-start" }}>
          <div>
            <h1 className="section-title">Admin Review</h1>
            <p className="section-sub">Review drafts, publish verified opportunities, and remove bad listings.</p>
          </div>
          <select className="filter-select" value={status} onChange={(event) => handleStatusChange(event.target.value)}>
            {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {opportunities.length === 0 ? (
          <div className="empty">
            <h3>No opportunities in this queue</h3>
            <p>Switch status filters to review another group.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {opportunities.map((opportunity) => (
              <div key={opportunity._id} className="card" style={{ padding: "1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", alignItems: "flex-start" }}>
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.4rem" }}>
                      <span style={{
                        padding: "0.25rem 0.7rem",
                        borderRadius: "999px",
                        background: `${statusColors[opportunity.status] || "var(--gray-600)"}22`,
                        color: statusColors[opportunity.status] || "var(--gray-600)",
                        fontSize: "0.75rem",
                        fontWeight: 800,
                        textTransform: "capitalize",
                      }}>
                        {opportunity.status}
                      </span>
                      {opportunity.isVerified && <span className="verified-badge">Verified</span>}
                      <span style={{ fontSize: "0.8rem", color: "var(--gray-600)", textTransform: "capitalize" }}>{opportunity.category}</span>
                    </div>
                    <h2 style={{ fontSize: "1.05rem", fontWeight: 800, marginBottom: "0.35rem" }}>{opportunity.title}</h2>
                    <p style={{ color: "var(--gray-600)", fontSize: "0.88rem", lineHeight: 1.55, marginBottom: "0.6rem" }}>
                      {opportunity.description.slice(0, 220)}{opportunity.description.length > 220 ? "..." : ""}
                    </p>
                    <div style={{ color: "var(--gray-600)", fontSize: "0.82rem" }}>
                      {opportunity.providerName}
                      {providerEmail(opportunity.providerId) ? ` - ${providerEmail(opportunity.providerId)}` : ""}
                      {" - "}
                      Deadline: {formatDate(opportunity.deadlines?.applicationDeadline)}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", justifyContent: "flex-end" }}>
                    {opportunity.status === "published" && (
                      <Link className="btn btn-outline btn-sm" href={`/opportunities/${opportunity._id}`}>View</Link>
                    )}
                    {opportunity.status !== "published" && (
                      <button className="btn btn-primary btn-sm" onClick={() => publishOpportunity(opportunity._id)} disabled={actionId === opportunity._id}>
                        {actionId === opportunity._id ? "Publishing..." : "Publish"}
                      </button>
                    )}
                    <button className="btn btn-danger btn-sm" onClick={() => deleteOpportunity(opportunity._id)} disabled={actionId === opportunity._id}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
