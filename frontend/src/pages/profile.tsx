import Head from "next/head";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Navbar from "../components/Navbar";
import { api } from "../lib/api";

const SKILLS_SUGGESTIONS = ["Python", "JavaScript", "Data Analysis", "Research", "Leadership", "Communication", "Project Management"];

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    api.get("/auth/me")
      .then((data) => setProfile(data))
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  const handleChange = (field: string, value: any) => {
    setProfile((p: any) => ({ ...p, [field]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const updated = await api.put("/auth/me", {
        firstName: profile.firstName,
        lastName: profile.lastName,
        bio: profile.bio,
        skills: profile.skills,
        interests: profile.interests,
        educationLevel: profile.educationLevel,
        fieldOfStudy: profile.fieldOfStudy,
        locationPreference: profile.locationPreference,
      });
      setProfile(updated);
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({ ...stored, firstName: updated.firstName }));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to save profile.");
    }
    setSaving(false);
  };

  if (loading) return (<><Navbar /><div className="spinner" /></>);
  if (!profile) return null;

  return (
    <>
      <Head><title>My Profile – ScholarLink NG</title></Head>
      <Navbar />
      <div className="container" style={{ maxWidth: 700, paddingTop: "2rem", paddingBottom: "3rem" }}>
        <h1 className="section-title">My Profile</h1>
        <p className="section-sub">Keep your profile up to date to get better opportunity matches</p>

        {error && <div className="alert alert-error">{error}</div>}
        {saved && <div className="alert alert-success">Profile saved successfully!</div>}

        <form onSubmit={handleSave} className="card" style={{ padding: "2rem", marginTop: "1rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-input" value={profile.firstName || ""} onChange={(e) => handleChange("firstName", e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-input" value={profile.lastName || ""} onChange={(e) => handleChange("lastName", e.target.value)} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" value={profile.email || ""} disabled style={{ opacity: 0.6 }} />
          </div>
          <div className="form-group">
            <label className="form-label">Bio</label>
            <textarea className="form-textarea" rows={3} value={profile.bio || ""} onChange={(e) => handleChange("bio", e.target.value)} placeholder="Tell us a bit about yourself..." />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Education Level</label>
              <select className="form-select" value={profile.educationLevel || ""} onChange={(e) => handleChange("educationLevel", e.target.value)}>
                <option value="">Select level</option>
                {["SSCE", "Undergraduate", "Graduate", "Other"].map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Field of Study</label>
              <input className="form-input" value={profile.fieldOfStudy || ""} onChange={(e) => handleChange("fieldOfStudy", e.target.value)} placeholder="e.g. Computer Science" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Location Preference</label>
            <select className="form-select" value={profile.locationPreference || ""} onChange={(e) => handleChange("locationPreference", e.target.value)}>
              <option value="">No preference</option>
              <option value="Nigeria">Nigeria</option>
              <option value="Abroad">Abroad</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Skills (comma-separated)</label>
            <input
              className="form-input"
              value={(profile.skills || []).join(", ")}
              onChange={(e) => handleChange("skills", e.target.value.split(",").map((s: string) => s.trim()).filter(Boolean))}
              placeholder="e.g. Python, Leadership, Research"
            />
            <div style={{ marginTop: "0.4rem", display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              {SKILLS_SUGGESTIONS.filter((s) => !(profile.skills || []).includes(s)).slice(0, 5).map((s) => (
                <button key={s} type="button" className="btn btn-outline btn-sm" onClick={() => handleChange("skills", [...(profile.skills || []), s])}>
                  + {s}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
      <footer className="footer"><div className="container"><p>ScholarLink NG &copy; {new Date().getFullYear()}</p></div></footer>
    </>
  );
}
