import useAuth from "../hooks/useAuth";
import { formatDate } from "../utils/formatCurrency";

const roleLabels = { USER: "Donor", CAMPAIGN_CREATOR: "Campaign creator", ADMIN: "Administrator" };

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-3xl font-bold">Profile</h1>
      <dl className="rounded-lg border border-rule bg-white px-5 py-2">
        <div className="ledger-row"><dt className="text-ink/60">Name</dt><dd className="font-medium">{user.name}</dd></div>
        <div className="ledger-row"><dt className="text-ink/60">Email</dt><dd className="font-medium">{user.email}</dd></div>
        <div className="ledger-row"><dt className="text-ink/60">Roles</dt><dd className="font-medium">{user.roles.map((r) => roleLabels[r] ?? r).join(", ")}</dd></div>
        <div className="flex items-baseline justify-between gap-4 py-2"><dt className="text-ink/60">Member since</dt><dd className="font-medium">{formatDate(user.createdAt)}</dd></div>
      </dl>
    </div>
  );
}
