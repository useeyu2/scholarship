import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import { api } from "../lib/api";

type OpportunityStatus = "draft" | "published" | "closed" | "archived";

interface Opportunity {
  _id: string;
  title: string;
  description: string;
  category: string;
  providerName: string;
  award?: { type?: string; amount?: number; currency?: string };
  eligibility?: { fieldsOfStudy?: string[]; countries?: string[]; educationLevel?: string[] };
  location?: { type?: string; city?: string; country?: string };
  deadlines?: { applicationDeadline?: string };
  requirements?: { documents?: string[]; recommendationLettersRequired?: number };
  tags?: string[];
  externalLink?: string;
  status: OpportunityStatus;
  applicationCount?: number;
  createdAt?: string;
}

interface ProviderApplication {
  _id: string;
  status: string;
  coverLetter?: string;
  resumeUrl?: string;
  createdAt: string;
  decision?: { status?: string; feedback?: string; decidedAt?: string };
  applicantId?: {
    _id: string;
    email: string;
    firstName: string;
    lastName: string;
    educationLevel?: string;
    fieldOfStudy?: string;
  };
}

interface OpportunityForm {
  title: string;
  providerName: string;
  category: string;
  description: string;
  applicationDeadline: string;
  locationType: string;
  city: string;
  country: string;
  awardType: string;
  awardAmount: string;
  currency: string;
  educationLevel: string;
  fieldsOfStudy: string;
  countries: string;
  documents: string;
  recommendationLettersRequired: string;
  tags: string;
  externalLink: string;
}

const emptyForm: OpportunityForm = {
  title: "",
  providerName: "",
  category: "scholarship",
  description: "",
  applicationDeadline: "",
  locationType: "remote",
  city: "",
  country: "Nigeria",
  awardType: "other",
  awardAmount: "",
  currency: "NGN",
  educationLevel: "",
  fieldsOfStudy: "",
  countries: "Nigeria",
  documents: "resume",
  recommendationLettersRequired: "0",
  tags: "",
  externalLink: "",
};

const categories = ["scholarship", "grant", "internship", "fellowship", "job"];
const statusColors: Record<string, string> = {
  draft: "var(--warning)",
  published: "var(--success)",
  closed: "var(--gray-600)",
  archived: "var(--gray-700)",
  submitted: "var(--primary)",
  under_review: "var(--warning)",
  accepted: "var(--success)",
  rejected: "var(--danger)",
  waitlisted: "#7c3aed",
};

const splitList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const dateForInput = (value?: string) => (value ? value.slice(0, 10) : "");

const formFromOpportunity = (opportunity: Opportunity): OpportunityForm => ({
  title: opportunity.title || "",
  providerName: opportunity.providerName || "",
  category: opportunity.category || "scholarship",
  description: opportunity.description || "",
  applicationDeadline: dateForInput(opportunity.deadlines?.applicationDeadline),
  locationType: opportunity.location?.type || "remote",
  city: opportunity.location?.city || "",
  country: opportunity.location?.country || "",
  awardType: opportunity.award?.type || "other",
  awardAmount: opportunity.award?.amount ? String(opportunity.award.amount) : "",
  currency: opportunity.award?.currency || "NGN",
  educationLevel: (opportunity.eligibility?.educationLevel || []).join(", "),
  fieldsOfStudy: (opportunity.eligibility?.fieldsOfStudy || []).join(", "),
  countries: (opportunity.eligibility?.countries || []).join(", "),
  documents: (opportunity.requirements?.documents || []).join(", "),
  recommendationLettersRequired: String(opportunity.requirements?.recommendationLettersRequired || 0),
  tags: (opportunity.tags || []).join(", "),
  externalLink: opportunity.externalLink || "",
});

export default function ProviderDashboardPage() {
  const router = useRouter();
  const [userRole, setUserRole] = useState("");
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [form, setForm] = useState<OpportunityForm>(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reviewOpportunityId, setReviewOpportunityId] = useState("");
  const [reviewLoadingId, setReviewLoadingId] = useState("");
  const [applicationsByOpportunity, setApplicationsByOpportunity] = useState<Record<string, ProviderApplication[]>>({});
  const [decisionStatus, setDecisionStatus] = useState<Record<string, string>>({});
  const [decisionFeedback, setDecisionFeedback] = useState<Record<string, string>>({});
  const [decisionLoadingId, setDecisionLoadingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canManage = useMemo(() => ["institution", "organization", "admin"].includes(userRole), [userRole]);

  const loadOpportunities = async () => {
    const data = await api.get("/opportunities/mine");
    setOpportunities(data);
  };

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (!token || !stored) {
      router.push("/login");
      return;
    }

    const parsed = JSON.parse(stored);
    setUserRole(parsed.role || "");
    if (!["institution", "organization", "admin"].includes(parsed.role)) {
      setLoading(false);
      return;
    }

    loadOpportunities()
      .catch((err: any) => setError(err.message || "Unable to load opportunities."))
      .finally(() => setLoading(false));
  }, [router]);

  const updateField = (field: keyof OpportunityForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId("");
    setError("");
    setSuccess("");
  };

  const buildPayload = () => ({
    title: form.title,
    description: form.description,
    category: form.category,
    providerName: form.providerName,
    award: {
      type: form.awardType,
      amount: form.awardAmount ? Number(form.awardAmount) : undefined,
      currency: form.currency,
    },
    eligibility: {
      educationLevel: splitList(form.educationLevel),
      fieldsOfStudy: splitList(form.fieldsOfStudy),
      countries: splitList(form.countries),
    },
    location: {
      type: form.locationType,
      city: form.city || undefined,
      country: form.country || undefined,
    },
    deadlines: {
      applicationDeadline: form.applicationDeadline,
    },
    requirements: {
      documents: splitList(form.documents),
      recommendationLettersRequired: Math.max(0, Number(form.recommendationLettersRequired) || 0),
    },
    tags: splitList(form.tags),
    externalLink: form.externalLink || undefined,
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        await api.put(`/opportunities/${editingId}`, buildPayload());
        setSuccess("Opportunity updated.");
      } else {
        await api.post("/opportunities", buildPayload());
        setSuccess(userRole === "admin" ? "Opportunity published." : "Opportunity saved as draft for admin review.");
      }
      await loadOpportunities();
      resetForm();
    } catch (err: any) {
      setError(err.message || "Unable to save opportunity.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (opportunity: Opportunity) => {
    setEditingId(opportunity._id);
    setForm(formFromOpportunity(opportunity));
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this opportunity?")) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/opportunities/${id}`);
      await loadOpportunities();
      if (editingId === id) resetForm();
      setSuccess("Opportunity deleted.");
    } catch (err: any) {
      setError(err.message || "Unable to delete opportunity.");
    }
  };

  const loadApplications = async (opportunityId: string) => {
    const data = await api.get(`/applications/opportunities/${opportunityId}/applications`);
    setApplicationsByOpportunity((current) => ({ ...current, [opportunityId]: data }));
  };

  const toggleApplications = async (opportunityId: string) => {
    if (reviewOpportunityId === opportunityId) {
      setReviewOpportunityId("");
      return;
    }

    setReviewOpportunityId(opportunityId);
    if (applicationsByOpportunity[opportunityId]) return;

    setReviewLoadingId(opportunityId);
    setError("");
    try {
      await loadApplications(opportunityId);
    } catch (err: any) {
      setError(err.message || "Unable to load applications.");
    } finally {
      setReviewLoadingId("");
    }
  };

  const updateDecision = async (opportunityId: string, applicationId: string) => {
    const status = decisionStatus[applicationId] || "under_review";
    const feedback = decisionFeedback[applicationId] || "";
    setDecisionLoadingId(applicationId);
    setError("");
    setSuccess("");
    try {
      await api.patch(`/applications/${applicationId}/decision`, { status, feedback });
      await loadApplications(opportunityId);
      setSuccess("Application decision updated.");
    } catch (err: any) {
      setError(err.message || "Unable to update application decision.");
    } finally {
      setDecisionLoadingId("");
    }
  };

  if (loading) return (<><Navbar /><div className="spinner" /></>);

  if (!canManage) {
    return (
      <>
        <Head><title>Provider Dashboard - ScholarLink NG</title></Head>
        <Navbar />
        <div className="container">
          <div className="empty">
            <h3>Provider access required</h3>
            <p>Create an institution or organization account to post opportunities.</p>
            <Link href="/register?role=institution" className="btn btn-primary" style={{ marginTop: "1rem" }}>Create Provider Account</Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head><title>Provider Dashboard - ScholarLink NG</title></Head>
      <Navbar />
      <div className="container" style={{ paddingTop: "2rem", paddingBottom: "3rem" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <h1 className="section-title">Provider Dashboard</h1>
            <p className="section-sub">Create and manage opportunities for admin review.</p>
          </div>
          {editingId && <button className="btn btn-outline" onClick={resetForm}>New Draft</button>}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: "1rem" }}>
            {editingId ? "Edit Opportunity" : "Create Opportunity"}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-input" value={form.title} onChange={(e) => updateField("title", e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Provider Name</label>
              <input className="form-input" value={form.providerName} onChange={(e) => updateField("providerName", e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={(e) => updateField("category", e.target.value)}>
                {categories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Deadline</label>
              <input className="form-input" type="date" value={form.applicationDeadline} onChange={(e) => updateField("applicationDeadline", e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" rows={5} value={form.description} onChange={(e) => updateField("description", e.target.value)} required />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Location Type</label>
              <select className="form-select" value={form.locationType} onChange={(e) => updateField("locationType", e.target.value)}>
                <option value="remote">remote</option>
                <option value="on-site">on-site</option>
                <option value="hybrid">hybrid</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" value={form.city} onChange={(e) => updateField("city", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Country</label>
              <input className="form-input" value={form.country} onChange={(e) => updateField("country", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Award Type</label>
              <select className="form-select" value={form.awardType} onChange={(e) => updateField("awardType", e.target.value)}>
                <option value="cash">cash</option>
                <option value="tuition">tuition</option>
                <option value="stipend">stipend</option>
                <option value="other">other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Amount</label>
              <input className="form-input" type="number" min="0" value={form.awardAmount} onChange={(e) => updateField("awardAmount", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Currency</label>
              <input className="form-input" value={form.currency} onChange={(e) => updateField("currency", e.target.value.toUpperCase())} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Education Levels</label>
              <input className="form-input" value={form.educationLevel} onChange={(e) => updateField("educationLevel", e.target.value)} placeholder="Undergraduate, Graduate" />
            </div>
            <div className="form-group">
              <label className="form-label">Fields of Study</label>
              <input className="form-input" value={form.fieldsOfStudy} onChange={(e) => updateField("fieldsOfStudy", e.target.value)} placeholder="Engineering, Finance" />
            </div>
            <div className="form-group">
              <label className="form-label">Eligible Countries</label>
              <input className="form-input" value={form.countries} onChange={(e) => updateField("countries", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Required Documents</label>
              <input className="form-input" value={form.documents} onChange={(e) => updateField("documents", e.target.value)} placeholder="resume, transcript" />
            </div>
            <div className="form-group">
              <label className="form-label">Recommendation Letters</label>
              <input className="form-input" type="number" min="0" value={form.recommendationLettersRequired} onChange={(e) => updateField("recommendationLettersRequired", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Tags</label>
              <input className="form-input" value={form.tags} onChange={(e) => updateField("tags", e.target.value)} placeholder="remote, women-in-stem" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">External Apply Link</label>
            <input className="form-input" type="url" value={form.externalLink} onChange={(e) => updateField("externalLink", e.target.value)} placeholder="https://example.com/apply" />
          </div>

          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Save Changes" : "Save Draft"}
          </button>
        </form>

        <div className="section" style={{ paddingTop: 0 }}>
          <h2 className="section-title">My Opportunities</h2>
          {opportunities.length === 0 ? (
            <div className="empty">
              <h3>No opportunities yet</h3>
              <p>Create your first draft above.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {opportunities.map((opportunity) => {
                const applications = applicationsByOpportunity[opportunity._id] || [];
                const isReviewOpen = reviewOpportunityId === opportunity._id;

                return (
                  <div key={opportunity._id} className="card">
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                      <div style={{ flex: 1, minWidth: 220 }}>
                        <div style={{ fontWeight: 800 }}>{opportunity.title}</div>
                        <div style={{ fontSize: "0.85rem", color: "var(--gray-600)", marginTop: "0.25rem" }}>
                          {opportunity.category} - {opportunity.applicationCount || 0} application{opportunity.applicationCount === 1 ? "" : "s"}
                        </div>
                      </div>
                      <span style={{
                        padding: "0.3rem 0.75rem",
                        borderRadius: "999px",
                        background: `${statusColors[opportunity.status]}22`,
                        color: statusColors[opportunity.status],
                        fontSize: "0.78rem",
                        fontWeight: 800,
                        textTransform: "capitalize",
                      }}>
                        {opportunity.status}
                      </span>
                      {opportunity.status === "published" && (
                        <Link className="btn btn-outline btn-sm" href={`/opportunities/${opportunity._id}`}>View</Link>
                      )}
                      <button className="btn btn-outline btn-sm" onClick={() => toggleApplications(opportunity._id)}>
                        {isReviewOpen ? "Hide Applications" : "Review Applications"}
                      </button>
                      <button className="btn btn-outline btn-sm" onClick={() => handleEdit(opportunity)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(opportunity._id)}>Delete</button>
                    </div>

                    {isReviewOpen && (
                      <div style={{ borderTop: "1px solid var(--gray-200)", marginTop: "1rem", paddingTop: "1rem" }}>
                        {reviewLoadingId === opportunity._id ? (
                          <div className="spinner" />
                        ) : applications.length === 0 ? (
                          <p style={{ color: "var(--gray-600)", fontSize: "0.9rem" }}>No applications submitted yet.</p>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                            {applications.map((application) => {
                              const applicant = application.applicantId;
                              const selectedStatus =
                                decisionStatus[application._id] ||
                                (["under_review", "accepted", "rejected", "waitlisted"].includes(application.status)
                                  ? application.status
                                  : "under_review");

                              return (
                                <div key={application._id} style={{ border: "1px solid var(--gray-200)", borderRadius: "0.5rem", padding: "1rem" }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
                                    <div>
                                      <div style={{ fontWeight: 800 }}>
                                        {applicant ? `${applicant.firstName} ${applicant.lastName}` : "Applicant"}
                                      </div>
                                      <div style={{ fontSize: "0.82rem", color: "var(--gray-600)", marginTop: "0.2rem" }}>
                                        {applicant?.email}
                                        {applicant?.educationLevel ? ` - ${applicant.educationLevel}` : ""}
                                        {applicant?.fieldOfStudy ? `, ${applicant.fieldOfStudy}` : ""}
                                      </div>
                                    </div>
                                    <span style={{
                                      padding: "0.3rem 0.75rem",
                                      borderRadius: "999px",
                                      background: `${statusColors[application.status] || "var(--primary)"}22`,
                                      color: statusColors[application.status] || "var(--primary)",
                                      fontSize: "0.78rem",
                                      fontWeight: 800,
                                      textTransform: "capitalize",
                                      alignSelf: "flex-start",
                                    }}>
                                      {application.status.replace("_", " ")}
                                    </span>
                                  </div>
                                  <div style={{ fontSize: "0.85rem", color: "var(--gray-700)", lineHeight: 1.6, whiteSpace: "pre-line", marginBottom: "0.75rem" }}>
                                    {application.coverLetter || "No cover letter provided."}
                                  </div>
                                  {application.resumeUrl && (
                                    <a href={application.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ marginBottom: "0.75rem" }}>
                                      Open Resume
                                    </a>
                                  )}
                                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.5rem", alignItems: "center" }}>
                                    <select
                                      className="form-select"
                                      value={selectedStatus}
                                      onChange={(event) => setDecisionStatus((current) => ({ ...current, [application._id]: event.target.value }))}
                                    >
                                      <option value="under_review">under review</option>
                                      <option value="accepted">accepted</option>
                                      <option value="rejected">rejected</option>
                                      <option value="waitlisted">waitlisted</option>
                                    </select>
                                    <input
                                      className="form-input"
                                      value={decisionFeedback[application._id] ?? application.decision?.feedback ?? ""}
                                      onChange={(event) => setDecisionFeedback((current) => ({ ...current, [application._id]: event.target.value }))}
                                      placeholder="Feedback for applicant"
                                    />
                                    <button
                                      className="btn btn-primary btn-sm"
                                      onClick={() => updateDecision(opportunity._id, application._id)}
                                      disabled={decisionLoadingId === application._id}
                                    >
                                      {decisionLoadingId === application._id ? "Saving..." : "Save"}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
