import { formatCurrency } from "../utils/formatCurrency";

/** The platform's signature: money in, money out, what is left. */
export default function LedgerSummary({ raised, spent, remaining, className = "" }) {
  return (
    <dl className={`num ${className}`}>
      <div className="ledger-row">
        <dt className="text-ink/70">Raised</dt>
        <dd className="font-semibold text-tide-dark">{formatCurrency(raised)}</dd>
      </div>
      <div className="ledger-row">
        <dt className="text-ink/70">Spent</dt>
        <dd className="font-semibold">&minus; {formatCurrency(spent)}</dd>
      </div>
      <div className="ledger-total flex items-baseline justify-between gap-4 pt-3">
        <dt className="font-semibold">Remaining</dt>
        <dd className="font-display text-2xl font-bold">{formatCurrency(remaining)}</dd>
      </div>
    </dl>
  );
}
