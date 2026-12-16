import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/Alert";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import {
  getAllCampaignsAdmin, getAllTransactions, getStats, getUsers, setCampaignStatus,
} from "../services/adminService";
import { formatCurrency, formatDate } from "../utils/formatCurrency";
import { errorMessage } from "../utils/validators";

const tabs = [
  { id: "campaigns", label: "Campaigns" },
  { id: "transactions", label: "Transactions" },
  { id: "users", label: "Users" },
];

export default function Admin() {
  const [tab, setTab] = useState("campaigns");
  const [stats, setStats] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [s, c, t, u] = await Promise.all([getStats(), getAllCampaignsAdmin(), getAllTransactions(), getUsers()]);
      setStats(s.data); setCampaigns(c.data); setTransactions(t.data); setUsers(u.data);
    } catch (err) {
      setError(errorMessage(err, "Could not load admin data"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const changeStatus = async (id, status) => {
    try {
      await setCampaignStatus(id, status);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (loading) return <Loader label="Loading platform data" />;

  const cards = stats && [
    ["Users", stats.totalUsers],
    ["Campaigns", `${stats.activeCampaigns} active of ${stats.totalCampaigns}`],
    ["Paid donations", stats.successfulDonations],
    ["Total raised", formatCurrency(stats.totalRaised)],
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Administration</h1>
      <Alert>{error}</Alert>

      {cards && (
        <dl className="num grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(([label, value]) => (
            <div key={label} className="rounded-lg border border-rule bg-white p-4">
              <dt className="text-sm text-ink/60">{label}</dt>
              <dd className="font-display text-xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="flex gap-1 border-b border-rule" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${tab === t.id ? "border-tide text-tide" : "border-transparent text-ink/60 hover:text-ink"}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        {tab === "campaigns" && (
          <table className="num w-full text-left text-sm">
            <thead className="border-b border-ink text-ink/60">
              <tr><th className="py-2 pr-4">Campaign</th><th className="pr-4">Creator</th><th className="pr-4">Raised</th><th>Status</th></tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id} className="border-b border-rule">
                  <td className="py-2 pr-4"><Link to={`/campaigns/${c.id}`} className="font-medium hover:text-tide">{c.title}</Link></td>
                  <td className="pr-4">{c.creatorName}</td>
                  <td className="pr-4">{formatCurrency(c.raisedAmount)} / {formatCurrency(c.targetAmount)}</td>
                  <td>
                    <select aria-label={`Status of ${c.title}`} value={c.status} onChange={(e) => changeStatus(c.id, e.target.value)} className="input w-auto py-1 text-sm">
                      <option value="ACTIVE">Active</option>
                      <option value="COMPLETED">Goal reached</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === "transactions" && (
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
        )}
        {tab === "users" && (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink text-ink/60">
              <tr><th className="py-2 pr-4">Name</th><th className="pr-4">Email</th><th className="pr-4">Roles</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-rule">
                  <td className="py-2 pr-4 font-medium">{u.name}</td>
                  <td className="pr-4">{u.email}</td>
                  <td className="pr-4">{u.roles.join(", ")}</td>
                  <td>{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
