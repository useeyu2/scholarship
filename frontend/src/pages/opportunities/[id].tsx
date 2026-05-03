import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import { api } from "../../lib/api";

interface Opportunity {
  _id: string;
  title: string;
  description: string;
  category: string;
  providerName: string;
  award?: { amount?: number; currency?: string; type?: string };
  deadlines?: { applicationDeadline?: string; decisionDate?: string };
  location?: { type?: string; city?: string; country?: string };
  eligibility?: { minGPA?: number; maxAge?: number; fieldsOfStudy?: string[]; countries?: string[]; educationLevel?: string[] };
  requirements?: { documents?: string[]; recommendationLettersRequired?: number };
  tags?: string[];
  isVerified?: boolean;
  externalLink?: string;
  views?: number;
  applicationCount?: number;
  status?: string;
}

function formatDate(d?: string) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });
}

function daysLeft(deadline?: string) {
  if (!deadline) return null;
  const diff = new Date(deadline).getTime() - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) return { label: "Closed", color: "var(--danger)" };
  if (days <= 7) return { label: `${days} day${days !== 1 ? "s" : ""} left`, color: "var(--warning)" };
  return { label: `${days} days left`, color: "var(--success)" };
}

const catClass: Record<string, string> = {
  scholarship: "cat-scholarship",
  internship: "cat-internship",
  job: "cat-job",
  fellowship: "cat-fellowship",
  grant: "cat-grant",
};

export default function OpportunityDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [opp, setOpp] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState("");
  const [applyError, setApplyError] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeFileName, setResumeFileName] = useState("");
  const [uploadingResume, setUploadingResume] = useState(false);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    if (!id) return;
    api.get(`/opportunities/${id}`)
      .then((data) => setOpp(data))
      .catch(() => setOpp(null))
      .finally(() => setLoading(false));

    if (localStorage.getItem("token")) {
      api.get(`/bookmarks/${id}/status`)
        .then((d) => setBookmarked(d.bookmarked))
        .catch(() => {});
    }
  }, [id]);

  const toggleBookmark = async () => {
    if (!isLoggedIn) { router.push("/login"); return; }
    setBookmarkLoading(true);
    try {
      if (bookmarked) {
        await api.delete(`/bookmarks/${id}`);
        setBookmarked(false);
      } else {
        await api.post(`/bookmarks/${id}`, {});
        setBookmarked(true);
      }
    } catch {}
    setBookmarkLoading(false);
  };

  const openApplyForm = () => {
    if (!isLoggedIn) { router.push("/login"); return; }
    setShowApplyForm(true);
  };

  const handleApply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isLoggedIn) { router.push("/login"); return; }
    setApplying(true);
    setApplyMsg("");
    setApplyError("");
    try {
      await api.post(`/applications/opportunities/${id}/apply`, { coverLetter, resumeUrl });
      setApplyMsg("Application submitted successfully!");
      setShowApplyForm(false);
      setCoverLetter("");
      setResumeUrl("");
      setResumeFileName("");
      setOpp((current) => current ? { ...current, applicationCount: (current.applicationCount || 0) + 1 } : current);
    } catch (err: any) {
      setApplyError(err.message || "Failed to apply.");
    }
    setApplying(false);
  };

  const handleResumeUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingResume(true);
    setApplyError("");
    setApplyMsg("");
    try {
      const result = await api.upload("/uploads", file);
      setResumeUrl(result.url);
      setResumeFileName(file.name);
      setApplyMsg("Resume uploaded. Submit the application when ready.");
    } catch (err: any) {
      setApplyError(err.message || "Upload failed. Paste a resume URL instead.");
    } finally {
      setUploadingResume(false);
      event.target.value = "";
    }
  };

  if (loading) return (<><Navbar /><div className="spinner" /></>);
  if (!opp) return (
    <>
      <Navbar />
      <div className="container">
        <div className="empty" style={{ marginTop: "4rem" }}>
          <h3>Opportunity not found</h3>
          <Link href="/opportunities" className="btn btn-primary" style={{ marginTop: "1rem" }}>Back to Browse</Link>
        </div>
      </div>
    </>
  );

  const dl = daysLeft(opp.deadlines?.applicationDeadline);
  const requiredDocuments = opp.requirements?.documents || [];
  const needsResume = requiredDocuments.some((doc) => /resume|cv/i.test(doc));

  return (
    <>
      <Head>
        <title>{opp.title} – ScholarLink NG</title>
        <meta name="description" content={opp.description?.slice(0, 150)} />
      </Head>
      <Navbar />

      <div className="container" style={{ paddingTop: "1.5rem", paddingBottom: "2rem" }}>
        <div className="breadcrumb">
          <Link href="/opportunities">Browse</Link>
          <span>/</span>
          <span>{opp.title}</span>
        </div>

        <div className="detail-header">
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
            <span className={`opp-category ${catClass[opp.category] || "cat-scholarship"}`}>{opp.category}</span>
            {opp.isVerified && <span className="verified-badge">✓ Verified Opportunity</span>}
            {dl && (
              <span style={{ marginLeft: "auto", fontWeight: 700, color: dl.color, fontSize: "0.9rem" }}>{dl.label}</span>
            )}
          </div>
          <h1 className="detail-title">{opp.title}</h1>
          <p className="detail-provider">by {opp.providerName}</p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <button
              className={`btn ${bookmarked ? "btn-outline" : "btn-primary"}`}
              onClick={toggleBookmark}
              disabled={bookmarkLoading}
            >
              {bookmarked ? "★ Saved" : "☆ Save"}
            </button>
            {opp.externalLink ? (
              <a href={opp.externalLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Apply on Provider Site
              </a>
            ) : (
              <button className="btn btn-primary" onClick={openApplyForm}>
                Apply Now
              </button>
            )}
          </div>
          {applyMsg && <div className="alert alert-success" style={{ marginTop: "1rem" }}>{applyMsg}</div>}
          {applyError && <div className="alert alert-error" style={{ marginTop: "1rem" }}>{applyError}</div>}
        </div>

        <div className="detail-grid">
          <div>
            <div className="detail-body">
              <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "1rem" }}>About this Opportunity</h2>
              <p style={{ lineHeight: 1.75, color: "var(--gray-700)", whiteSpace: "pre-line" }}>{opp.description}</p>

              {opp.eligibility && (
                <>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: "1.5rem 0 0.75rem" }}>Eligibility Requirements</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {opp.eligibility.minGPA && (
                      <div className="detail-stat">
                        <span className="detail-stat-label">Minimum GPA</span>
                        <span className="detail-stat-value">{opp.eligibility.minGPA}</span>
                      </div>
                    )}
                    {opp.eligibility.maxAge && (
                      <div className="detail-stat">
                        <span className="detail-stat-label">Maximum Age</span>
                        <span className="detail-stat-value">{opp.eligibility.maxAge} years</span>
                      </div>
                    )}
                    {opp.eligibility.educationLevel && opp.eligibility.educationLevel.length > 0 && (
                      <div className="detail-stat">
                        <span className="detail-stat-label">Education Level</span>
                        <span className="detail-stat-value">{opp.eligibility.educationLevel.join(", ")}</span>
                      </div>
                    )}
                    {opp.eligibility.fieldsOfStudy && opp.eligibility.fieldsOfStudy.length > 0 && (
                      <div className="detail-stat">
                        <span className="detail-stat-label">Fields of Study</span>
                        <span className="detail-stat-value">{opp.eligibility.fieldsOfStudy.join(", ")}</span>
                      </div>
                    )}
                    {opp.eligibility.countries && opp.eligibility.countries.length > 0 && (
                      <div className="detail-stat">
                        <span className="detail-stat-label">Open to</span>
                        <span className="detail-stat-value">{opp.eligibility.countries.join(", ")}</span>
                      </div>
                    )}
                  </div>
                </>
              )}

              {opp.requirements && (
                <>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: "1.5rem 0 0.75rem" }}>Required Documents</h3>
                  {opp.requirements.documents && opp.requirements.documents.length > 0 ? (
                    <ul style={{ paddingLeft: "1.25rem", color: "var(--gray-700)", lineHeight: 1.8 }}>
                      {opp.requirements.documents.map((d) => <li key={d} style={{ textTransform: "capitalize" }}>{d}</li>)}
                    </ul>
                  ) : <p style={{ color: "var(--gray-600)" }}>No documents specified</p>}
                  {(opp.requirements.recommendationLettersRequired || 0) > 0 && (
                    <p style={{ marginTop: "0.5rem", color: "var(--gray-700)", fontSize: "0.9rem" }}>
                      {opp.requirements.recommendationLettersRequired} recommendation letter(s) required
                    </p>
                  )}
                </>
              )}

              {opp.tags && opp.tags.length > 0 && (
                <>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: "1.5rem 0 0.75rem" }}>Tags</h3>
                  <div className="tags-list">
                    {opp.tags.map((t) => <span key={t} className="opp-tag">#{t}</span>)}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="detail-sidebar">
            <div className="sidebar-card">
              <div className="sidebar-card-title">Key Details</div>
              <div className="detail-stat">
                <span className="detail-stat-label">Category</span>
                <span className="detail-stat-value" style={{ textTransform: "capitalize" }}>{opp.category}</span>
              </div>
              <div className="detail-stat">
                <span className="detail-stat-label">Location</span>
                <span className="detail-stat-value" style={{ textTransform: "capitalize" }}>{opp.location?.type || "—"}</span>
              </div>
              {opp.location?.country && (
                <div className="detail-stat">
                  <span className="detail-stat-label">Country</span>
                  <span className="detail-stat-value">{opp.location.country}</span>
                </div>
              )}
              {opp.award?.amount ? (
                <div className="detail-stat">
                  <span className="detail-stat-label">Award</span>
                  <span className="detail-stat-value">{opp.award.currency} {opp.award.amount.toLocaleString()}</span>
                </div>
              ) : opp.award?.type === "tuition" ? (
                <div className="detail-stat">
                  <span className="detail-stat-label">Award</span>
                  <span className="detail-stat-value">Tuition Covered</span>
                </div>
              ) : null}
              <div className="detail-stat">
                <span className="detail-stat-label">Deadline</span>
                <span className="detail-stat-value" style={{ color: dl ? dl.color : undefined }}>
                  {formatDate(opp.deadlines?.applicationDeadline)}
                </span>
              </div>
              {opp.deadlines?.decisionDate && (
                <div className="detail-stat">
                  <span className="detail-stat-label">Decision Date</span>
                  <span className="detail-stat-value">{formatDate(opp.deadlines.decisionDate)}</span>
                </div>
              )}
              <div className="detail-stat">
                <span className="detail-stat-label">Views</span>
                <span className="detail-stat-value">{(opp.views || 0).toLocaleString()}</span>
              </div>
              <div className="detail-stat">
                <span className="detail-stat-label">Applicants</span>
                <span className="detail-stat-value">{(opp.applicationCount || 0).toLocaleString()}</span>
              </div>
            </div>

            <div className="sidebar-card">
              <div className="sidebar-card-title">Share</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <button
                  className="btn btn-outline btn-sm btn-block"
                  onClick={() => {
                    const url = window.location.href;
                    const text = `Check out this opportunity: ${opp.title} – ${url}`;
                    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
                  }}
                >
                  Share on WhatsApp
                </button>
                <button
                  className="btn btn-outline btn-sm btn-block"
                  onClick={() => { navigator.clipboard.writeText(window.location.href); }}
                >
                  Copy Link
                </button>
              </div>
            </div>

            {!opp.externalLink && (
              <div className="sidebar-card">
                <div className="sidebar-card-title">Apply Through ScholarLink</div>
                {!isLoggedIn ? (
                  <>
                    <p style={{ fontSize: "0.875rem", color: "var(--gray-600)", marginBottom: "0.75rem" }}>
                      Sign in to submit your application.
                    </p>
                    <Link href="/login" className="btn btn-primary btn-block">Sign In to Apply</Link>
                  </>
                ) : !showApplyForm ? (
                  <>
                    <p style={{ fontSize: "0.875rem", color: "var(--gray-600)", marginBottom: "0.75rem" }}>
                      Submit your cover letter and supporting document link.
                    </p>
                    <button className="btn btn-primary btn-block" onClick={openApplyForm}>Start Application</button>
                  </>
                ) : (
                  <form onSubmit={handleApply}>
                    {requiredDocuments.length > 0 && (
                      <div style={{ marginBottom: "1rem" }}>
                        <div style={{ fontSize: "0.82rem", fontWeight: 700, marginBottom: "0.45rem" }}>Required documents</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                          {requiredDocuments.map((doc) => (
                            <label key={doc} style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.82rem", color: "var(--gray-700)" }}>
                              <input type="checkbox" checked readOnly />
                              <span style={{ textTransform: "capitalize" }}>{doc}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="form-group">
                      <label className="form-label">Cover Letter</label>
                      <textarea
                        className="form-textarea"
                        rows={5}
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        placeholder="Explain why you are a strong fit..."
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Upload Resume{needsResume ? "" : " (optional)"}</label>
                      <input
                        className="form-input"
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
                        onChange={handleResumeUpload}
                        disabled={uploadingResume}
                      />
                      <div style={{ fontSize: "0.78rem", color: "var(--gray-600)", marginTop: "0.35rem" }}>
                        {uploadingResume ? "Uploading..." : resumeFileName ? `Uploaded: ${resumeFileName}` : "PDF, DOC, DOCX, JPG, or PNG up to 8MB"}
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Resume URL{needsResume ? "" : " (optional)"}</label>
                      <input
                        className="form-input"
                        type="url"
                        value={resumeUrl}
                        onChange={(e) => setResumeUrl(e.target.value)}
                        placeholder="https://drive.google.com/..."
                        required={needsResume}
                      />
                    </div>
                    <button className="btn btn-primary btn-block" type="submit" disabled={applying}>
                      {applying ? "Submitting..." : "Submit Application"}
                    </button>
                    <button
                      className="btn btn-outline btn-block"
                      type="button"
                      onClick={() => setShowApplyForm(false)}
                      style={{ marginTop: "0.5rem" }}
                    >
                      Cancel
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="container">
          <p>ScholarLink NG &copy; {new Date().getFullYear()}</p>
        </div>
      </footer>
    </>
  );
}
