import { useEffect, useState } from "react";
import CampaignCard from "../components/CampaignCard";
import Loader from "../components/Loader";
import Alert from "../components/Alert";
import LedgerSummary from "../components/LedgerSummary";
import useCampaigns from "../hooks/useCampaigns";

const filters = [
  { value: "", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "COMPLETED", label: "Goal reached" },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const { campaigns, loading, error } = useCampaigns({ q, status });

  // Wait for a pause in typing before asking the server.
  useEffect(() => {
    const t = setTimeout(() => setQ(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div className="space-y-10">
      <section className="grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            Fund an idea. See where every rupee goes.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-ink/70">
            Back a campaign in a few taps. Each one keeps a public ledger of what came in, what was spent and what is left.
          </p>
          <div className="mt-6 max-w-md">
            <label htmlFor="search" className="label">Find a campaign</label>
            <input
              id="search"
              type="search"
              className="input"
              placeholder="Try &ldquo;school&rdquo; or &ldquo;medical&rdquo;"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <aside className="rounded-lg border border-rule bg-white p-5" aria-label="Example ledger">
          <p className="mb-3 text-sm text-ink/60">How a ledger reads (example)</p>
          <LedgerSummary raised={25000} spent={7000} remaining={18000} />
        </aside>
      </section>

      <section aria-labelledby="campaigns-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="campaigns-heading" className="text-2xl font-bold">Campaigns</h2>
          <div className="flex gap-1" role="group" aria-label="Filter by status">
            {filters.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatus(f.value)}
                aria-pressed={status === f.value}
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  status === f.value ? "bg-ink text-white" : "bg-white text-ink/70 hover:bg-ink/5"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <Alert>{error}</Alert>
        {loading ? (
          <Loader label="Loading campaigns" />
        ) : campaigns.length === 0 && !error ? (
          <p className="py-12 text-center text-ink/60">
            {q ? `No campaigns match "${q}".` : "No campaigns yet. Be the first to start one."}
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((c) => <CampaignCard key={c.id} campaign={c} />)}
          </div>
        )}
      </section>
    </div>
  );
}
