import Link from "next/link";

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

const catClass: Record<string, string> = {
  scholarship: "cat-scholarship",
  internship: "cat-internship",
  job: "cat-job",
  fellowship: "cat-fellowship",
  grant: "cat-grant",
};

function daysLeft(deadline?: string) {
  if (!deadline) return null;
  const diff = new Date(deadline).getTime() - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) return "Closed";
  if (days === 0) return "Due today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

export default function OpportunityCard({ opp }: { opp: Opportunity }) {
  const dl = daysLeft(opp.deadlines?.applicationDeadline);

  return (
    <div className="card opp-card">
      <div className="opp-card-header">
        <div style={{ flex: 1 }}>
          <span className={`opp-category ${catClass[opp.category] || "cat-scholarship"}`}>
            {opp.category}
          </span>
          {opp.isVerified && (
            <span className="verified-badge" style={{ marginLeft: "0.5rem" }}>
              ✓ Verified
            </span>
          )}
        </div>
      </div>
      <div className="opp-title">{opp.title}</div>
      <div className="opp-provider">{opp.providerName}</div>
      <div className="opp-desc">{opp.description}</div>
      <div className="opp-meta">
        {opp.location?.type && <span className="opp-tag">{opp.location.type}</span>}
        {opp.location?.country && <span className="opp-tag">{opp.location.country}</span>}
        {opp.award?.amount ? (
          <span className="opp-tag">
            {opp.award.currency} {opp.award.amount.toLocaleString()}
          </span>
        ) : opp.award?.type === "tuition" ? (
          <span className="opp-tag">Tuition covered</span>
        ) : null}
        {dl && <span className="opp-deadline">{dl}</span>}
      </div>
      {opp.tags && opp.tags.length > 0 && (
        <div className="opp-meta">
          {opp.tags.slice(0, 3).map((t) => (
            <span key={t} className="opp-tag">#{t}</span>
          ))}
        </div>
      )}
      <div className="opp-card-footer">
        <Link href={`/opportunities/${opp._id}`} className="btn btn-primary btn-sm">
          View Details
        </Link>
      </div>
    </div>
  );
}
