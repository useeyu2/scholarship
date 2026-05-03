import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState, useCallback } from "react";
import Navbar from "../../components/Navbar";
import OpportunityCard from "../../components/OpportunityCard";
import { api } from "../../lib/api";

interface Opportunity {
  _id: string;
  title: string;
  description: string;
  category: string;
  providerName: string;
  award?: { amount?: number; currency?: string; type?: string };
  deadlines?: { applicationDeadline?: string };
  location?: { type?: string; country?: string };
  tags?: string[];
  isVerified?: boolean;
}

const CATEGORIES = ["scholarship", "grant", "internship", "fellowship", "job"];
const LOCATIONS = ["remote", "on-site", "hybrid"];

export default function OpportunitiesPage() {
  const router = useRouter();
  const { q: qParam, category: catParam } = router.query;

  const [search, setSearch] = useState((qParam as string) || "");
  const [category, setCategory] = useState((catParam as string) || "");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("");
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchOpportunities = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "12" });
      if (search) params.set("q", search);
      if (category) params.set("category", category);
      if (location) params.set("location", location);
      if (country) params.set("country", country);

      const data = await api.get(`/opportunities?${params}`);
      setOpportunities(data.opportunities);
      setPagination(data.pagination);
    } catch (err: any) {
      setOpportunities([]);
      setPagination({ page: 1, pages: 1, total: 0 });
      setError(err.message || "Unable to load opportunities.");
    } finally {
      setLoading(false);
    }
  }, [search, category, location, country]);

  useEffect(() => {
    if (catParam) setCategory(catParam as string);
    if (qParam) setSearch(qParam as string);
  }, [catParam, qParam]);

  useEffect(() => {
    fetchOpportunities(1);
  }, [fetchOpportunities]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOpportunities(1);
  };

  return (
    <>
      <Head>
        <title>Browse Opportunities – ScholarLink NG</title>
      </Head>
      <Navbar />

      <div style={{ background: "var(--gray-900)", padding: "2rem 0 1.5rem" }}>
        <div className="container">
          <h1 style={{ color: "#fff", fontWeight: 800, fontSize: "1.8rem", marginBottom: "1rem" }}>
            Browse Opportunities
          </h1>
          <form onSubmit={handleSearch}>
            <div className="search-bar" style={{ maxWidth: "600px" }}>
              <input
                className="search-input"
                type="text"
                placeholder="Search scholarships, internships, grants..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="search-btn">Search</button>
            </div>
          </form>
        </div>
      </div>

      <div className="container">
        <div className="filters-row">
          <select
            className="filter-select"
            value={category}
            onChange={(e) => { setCategory(e.target.value); }}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
            ))}
          </select>
          <select
            className="filter-select"
            value={location}
            onChange={(e) => { setLocation(e.target.value); }}
          >
            <option value="">All Locations</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
            ))}
          </select>
          <input
            className="filter-select"
            type="text"
            placeholder="Country (e.g. Nigeria)"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            style={{ minWidth: 160 }}
          />
          {(category || location || country) && (
            <button
              className="btn btn-sm btn-outline"
              onClick={() => { setCategory(""); setLocation(""); setCountry(""); }}
            >
              Clear Filters
            </button>
          )}
          <span style={{ marginLeft: "auto", fontSize: "0.85rem", color: "var(--gray-600)", alignSelf: "center" }}>
            {pagination.total} result{pagination.total !== 1 ? "s" : ""}
          </span>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="spinner" />
        ) : opportunities.length === 0 ? (
          <div className="empty">
            <h3>No opportunities found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="grid-3">
              {opportunities.map((opp) => (
                <OpportunityCard key={opp._id} opp={opp} />
              ))}
            </div>
            {pagination.pages > 1 && (
              <div className="pagination">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    className={`page-btn${p === pagination.page ? " active" : ""}`}
                    onClick={() => fetchOpportunities(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <footer className="footer">
        <div className="container">
          <p>ScholarLink NG &copy; {new Date().getFullYear()}</p>
        </div>
      </footer>
    </>
  );
}
