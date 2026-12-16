import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/Alert";
import CampaignCard from "../components/CampaignCard";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import useAuth from "../hooks/useAuth";
import { getMyCampaigns } from "../services/campaignService";
import { getMyDonations, getMyTransactions } from "../services/donationService";
import { formatCurrency, formatDate } from "../utils/formatCurrency";
import { errorMessage } from "../utils/validators";

export default function Dashboard() {
  const { user, hasRole } = useAuth();
  const isCreator = hasRole("CAMPAIGN_CREATOR") || hasRole("ADMIN");
  const [tab, setTab] = useState(isCreator ? "campaigns" : "donations");
  const [campaigns, setCampaigns] = useState([]);
  const [donations, setDonations] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      isCreator ? getMyCampaigns() : Promise.resolve({ data: [] }),
      getMyDonations(),
      getMyTransactions(),
    ])
      .then(([c, d, t]) => {
        setCampaigns(c.data);
        setDonations(d.data);
        setTransactions(t.data);
      })
      .catch((err) => setError(errorMessage(err, "Could not load your dashboard")))
      .finally(() => setLoading(false));
  }, [isCreator]);

  if (loading) return <Loader label="Loading your dashboard" />;

  const given = donations.filter((d) => d.status === "SUCCESS").reduce((s, d) => s + Number(d.amount), 0);
  const raised = campaigns.reduce((s, c) => s + Number(c.raisedAmount), 0);

  const tabs = [
    ...(isCreator ? [{ id: "campaigns", label: `My campaigns (${campaigns.length})` }] : []),
    { id: "donations", label: `My donations (${donations.length})` },
    { id: "transactions", label: "Transaction history" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Hello, {user.name.split(" ")[0]}</h1>
      <Alert>{error}</Alert>

      <dl className="num grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-rule bg-white p-4">
          <dt className="text-sm text-ink/60">You have given</dt>
          <dd className="font-display text-2xl font-bold">{formatCurrency(given)}</dd>
        </div>
        {isCreator && (
          <div className="rounded-lg border border-rule bg-white p-4">
            <dt className="text-sm text-ink/60">Raised across your campaigns</dt>
            <dd className="font-display text-2xl font-bold">{formatCurrency(raised)}</dd>
          </div>
        )}
      </dl>

      <div className="flex flex-wrap gap-1 border-b border-rule" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
              tab === t.id ? "border-tide text-tide" : "border-transparent text-ink/60 hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "campaigns" && (
        campaigns.length === 0 ? (
          <p className="text-ink/60">
            You have not started a campaign yet. <Link to="/dashboard/new" className="text-tide underline">Start one</Link>.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {campaigns.map((c) => <CampaignCard key={c.id} campaign={c} />)}
          </div>
        )
      )}

      {tab === "donations" && (
        donations.length === 0 ? (
          <p className="text-ink/60">No donations yet. <Link to="/" className="text-tide underline">Browse campaigns</Link>.</p>
        ) : (
          <ul className="num">
            {donations.map((d) => (
              <li key={d.id} className="ledger-row">
                <div>
                  <Link to={`/campaigns/${d.campaignId}`} className="font-medium hover:text-tide">{d.campaignTitle}</Link>
                  <p className="text-xs text-ink/60">{formatDate(d.donatedAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={d.status} />
                  <span className="font-semibold">{formatCurrency(d.amount)}</span>
                </div>
              </li>
            ))}
          </ul>
        )
      )}

      {tab === "transactions" && (
        transactions.length === 0 ? (
          <p className="text-ink/60">No transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="num w-full text-left text-sm">
              <thead className="border-b border-ink text-ink/60">
                <tr><th className="py-2 pr-4">Reference</th><th className="pr-4">Campaign</th><th className="pr-4">Date</th><th className="pr-4">Status</th><th className="text-right">Amount</th></tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id} className="border-b border-rule">
                    <td className="py-2 pr-4 font-mono text-xs">{t.transactionReference}</td>
                    <td className="pr-4">{t.campaignTitle}</td>
                    <td className="pr-4">{formatDate(t.createdAt)}</td>
                    <td className="pr-4"><StatusBadge status={t.status} /></td>
                    <td className="text-right font-semibold">{formatCurrency(t.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
}
