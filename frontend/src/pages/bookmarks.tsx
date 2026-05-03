import Head from "next/head";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Navbar from "../components/Navbar";
import OpportunityCard from "../components/OpportunityCard";
import { api } from "../lib/api";

export default function BookmarksPage() {
  const router = useRouter();
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    api.get("/bookmarks")
      .then(setOpportunities)
      .catch(() => setOpportunities([]))
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <>
      <Head><title>Saved Opportunities – ScholarLink NG</title></Head>
      <Navbar />
      <div className="container">
        <div className="section">
          <h1 className="section-title">Saved Opportunities</h1>
          <p className="section-sub">Opportunities you have bookmarked</p>
          {loading ? (
            <div className="spinner" />
          ) : opportunities.length === 0 ? (
            <div className="empty">
              <h3>No saved opportunities yet</h3>
              <p>Browse opportunities and click Save to add them here</p>
            </div>
          ) : (
            <div className="grid-3">
              {opportunities.map((opp: any) => (
                <OpportunityCard key={opp._id} opp={opp} />
              ))}
            </div>
          )}
        </div>
      </div>
      <footer className="footer"><div className="container"><p>ScholarLink NG &copy; {new Date().getFullYear()}</p></div></footer>
    </>
  );
}
