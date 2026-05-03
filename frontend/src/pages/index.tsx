import Head from "next/head";
import Link from "next/link";
import Navbar from "../components/Navbar";

const categories = [
  { label: "Scholarships", icon: "🎓", cat: "scholarship", desc: "Funding for your education" },
  { label: "Internships", icon: "💼", cat: "internship", desc: "Gain real work experience" },
  { label: "Fellowships", icon: "🌍", cat: "fellowship", desc: "Leadership & development programs" },
  { label: "Grants", icon: "💡", cat: "grant", desc: "Funding for projects & startups" },
  { label: "Jobs", icon: "🏢", cat: "job", desc: "Graduate & entry-level roles" },
];

export default function Home() {
  return (
    <>
      <Head>
        <title>ScholarLink NG – Find Scholarships, Internships & Opportunities</title>
        <meta name="description" content="Nigeria's best platform to discover scholarships, internships, fellowships and grants." />
      </Head>
      <Navbar />

      <div className="hero">
        <div className="container">
          <h1>Find Your Next Big Opportunity</h1>
          <p>
            Scholarships, internships, fellowships, and grants — all in one place, built for Nigerian students and young professionals.
          </p>
          <div className="hero-actions">
            <Link href="/opportunities" className="btn btn-primary" style={{ fontSize: "1rem", padding: "0.75rem 1.75rem" }}>
              Browse Opportunities
            </Link>
            <Link href="/register" className="btn" style={{ fontSize: "1rem", padding: "0.75rem 1.75rem", color: "#fff", border: "1.5px solid rgba(255,255,255,0.5)", background: "transparent" }}>
              Create Account
            </Link>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="section">
          <h2 className="section-title">Browse by Category</h2>
          <p className="section-sub">Find the type of opportunity that fits your goals</p>
          <div className="grid-3">
            {categories.map((c) => (
              <Link key={c.cat} href={`/opportunities?category=${c.cat}`} style={{ textDecoration: "none" }}>
                <div className="card" style={{ textAlign: "center", padding: "2rem 1.5rem", cursor: "pointer" }}>
                  <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>{c.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: "0.35rem" }}>{c.label}</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--gray-600)" }}>{c.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="section" style={{ background: "var(--primary-light)", borderRadius: "1rem", padding: "2.5rem", textAlign: "center" }}>
          <h2 style={{ fontWeight: 800, fontSize: "1.5rem", marginBottom: "0.5rem" }}>Are you an institution or organization?</h2>
          <p style={{ color: "var(--gray-700)", marginBottom: "1.25rem" }}>
            Post scholarships, internships, and grant opportunities to reach thousands of qualified Nigerian applicants.
          </p>
          <Link href="/register?role=institution" className="btn btn-primary">Post an Opportunity</Link>
        </div>
      </div>

      <footer className="footer">
        <div className="container">
          <p>ScholarLink NG &copy; {new Date().getFullYear()} — Helping Nigerians discover opportunities</p>
        </div>
      </footer>
    </>
  );
}
