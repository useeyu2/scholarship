import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Navbar from "../components/Navbar";
import { api } from "../lib/api";

interface Application {
  _id: string;
  status: string;
  createdAt: string;
  coverLetter?: string;
  resumeUrl?: string;
  decision?: {
    status?: string;
    feedback?: string;
    decidedAt?: string;
  };
  opportunityId: {
    _id: string;
    title: string;
    category: string;
    providerName: string;
    deadlines?: { applicationDeadline?: string };
  };
}

const statusColor: Record<string, string> = {
  draft: "var(--gray-600)",
  submitted: "var(--primary)",
  under_review: "var(--warning)",
  accepted: "var(--success)",
  rejected: "var(--danger)",
  waitlisted: "#7c3aed",
};

export default function ApplicationsPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    api.get("/applications/mine")
      .then(setApplications)
      .catch(() => setApplications([]))
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <>
      <Head><title>My Applications - ScholarLink NG</title></Head>
      <Navbar />
      <div className="container">
        <div className="section">
          <h1 className="section-title">My Applications</h1>
          <p className="section-sub">Track your application status across all opportunities</p>

          {loading ? (
            <div className="spinner" />
          ) : applications.length === 0 ? (
            <div className="empty">
              <h3>No applications yet</h3>
              <p>Browse opportunities and apply to get started</p>
              <Link href="/opportunities" className="btn btn-primary" style={{ marginTop: "1rem" }}>Browse Opportunities</Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {applications.map((app) => (
                <div key={app._id} className="card">
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "0.2rem" }}>
                        {app.opportunityId?.title || "Unknown Opportunity"}
                      </div>
                      <div style={{ fontSize: "0.85rem", color: "var(--gray-600)" }}>
                        {app.opportunityId?.providerName} - <span style={{ textTransform: "capitalize" }}>{app.opportunityId?.category}</span>
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "var(--gray-600)", marginTop: "0.2rem" }}>
                        Applied {new Date(app.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                      </div>
                    </div>
                    <span style={{
                      padding: "0.3rem 0.85rem",
                      borderRadius: "999px",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      background: (statusColor[app.status] || "var(--primary)") + "22",
                      color: statusColor[app.status] || "var(--primary)",
                      textTransform: "capitalize",
                      whiteSpace: "nowrap",
                    }}>
                      {app.status.replace("_", " ")}
                    </span>
                    <Link href={`/opportunities/${app.opportunityId?._id}`} className="btn btn-outline btn-sm">
                      View
                    </Link>
                  </div>

                  <div style={{ borderTop: "1px solid var(--gray-200)", marginTop: "1rem", paddingTop: "1rem" }}>
                    {app.coverLetter && (
                      <div style={{ marginBottom: "0.85rem" }}>
                        <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--gray-700)", marginBottom: "0.35rem" }}>Cover Letter</div>
                        <p style={{ fontSize: "0.88rem", color: "var(--gray-700)", lineHeight: 1.6, whiteSpace: "pre-line" }}>{app.coverLetter}</p>
                      </div>
                    )}
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                      {app.resumeUrl && (
                        <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">Open Resume</a>
                      )}
                      {app.decision?.feedback && (
                        <span style={{ fontSize: "0.88rem", color: "var(--gray-700)" }}>
                          Feedback: {app.decision.feedback}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <footer className="footer"><div className="container"><p>ScholarLink NG &copy; {new Date().getFullYear()}</p></div></footer>
    </>
  );
}
