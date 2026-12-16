import { Link } from "react-router-dom";
import ProgressBar from "./ProgressBar";
import StatusBadge from "./StatusBadge";
import { daysLeft, formatCurrency } from "../utils/formatCurrency";

export default function CampaignCard({ campaign: c }) {
  const left = daysLeft(c.endDate);
  return (
    <Link
      to={`/campaigns/${c.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-rule bg-white transition-shadow hover:shadow-md"
    >
      {c.imageUrl ? (
        <img src={c.imageUrl} alt="" loading="lazy" className="h-40 w-full object-cover" />
      ) : (
        <div className="flex h-40 items-center justify-center bg-tide-light font-display text-5xl font-bold text-tide/60" aria-hidden="true">
          {c.title.charAt(0).toUpperCase()}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold leading-snug group-hover:text-tide">{c.title}</h3>
          <StatusBadge status={c.status} />
        </div>
        <p className="text-sm text-ink/60">by {c.creatorName}</p>
        <div className="mt-auto space-y-2">
          <ProgressBar percent={c.progressPercent} label={`${c.title} progress`} />
          <div className="num flex items-baseline justify-between text-sm">
            <span>
              <strong>{formatCurrency(c.raisedAmount)}</strong>{" "}
              <span className="text-ink/60">of {formatCurrency(c.targetAmount)}</span>
            </span>
            <span className="text-ink/60">{c.progressPercent}%</span>
          </div>
          <p className="text-xs text-ink/60">
            {c.donorCount} {c.donorCount === 1 ? "donor" : "donors"}
            {c.status === "ACTIVE" && left !== null ? `, ${left} days left` : ""}
          </p>
        </div>
      </div>
    </Link>
  );
}
