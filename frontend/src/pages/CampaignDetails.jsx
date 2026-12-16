import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Alert from "../components/Alert";
import Button from "../components/Button";
import LedgerSummary from "../components/LedgerSummary";
import Loader from "../components/Loader";
import Modal from "../components/Modal";
import ProgressBar from "../components/ProgressBar";
import StatusBadge from "../components/StatusBadge";
import useAuth from "../hooks/useAuth";
import { closeCampaign, getCampaignById } from "../services/campaignService";
import { donate, getCampaignDonations } from "../services/donationService";
import { addExpense, deleteExpense, getCampaignExpenses } from "../services/expenseService";
import { daysLeft, formatCurrency, formatDate } from "../utils/formatCurrency";
import { amountError, errorMessage } from "../utils/validators";

const quick = [500, 1000, 2500, 5000];

export default function CampaignDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, hasRole } = useAuth();

  const [campaign, setCampaign] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [donateOpen, setDonateOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [donateError, setDonateError] = useState("");
  const [donating, setDonating] = useState(false);
  const paymentRef = useRef(null);

  const [expense, setExpense] = useState({ amount: "", description: "", receiptUrl: "" });
  const [expenseError, setExpenseError] = useState("");
  const [savingExpense, setSavingExpense] = useState(false);

  const isOwner = Boolean(user && campaign && (user.id === campaign.creatorId || hasRole("ADMIN")));

  const load = useCallback(async () => {
    try {
      const [c, e] = await Promise.all([getCampaignById(id), getCampaignExpenses(id)]);
      setCampaign(c.data);
      setExpenses(e.data);
      setError("");
    } catch (err) {
      setError(errorMessage(err, "Could not load this campaign"));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!isOwner) return;
    getCampaignDonations(id).then((r) => setDonations(r.data)).catch(() => {});
  }, [isOwner, id, campaign?.raisedAmount]);

  const openDonate = () => {
    if (!isAuthenticated) return navigate("/login", { state: { from: `/campaigns/${id}` } });
    paymentRef.current = crypto.randomUUID(); // idempotency key: retries never charge twice
    setAmount("");
    setDonateError("");
    setDonateOpen(true);
  };

  const submitDonation = async (e) => {
    e.preventDefault();
    const problem = amountError(amount);
    if (problem) return setDonateError(problem);
    setDonating(true);
    setDonateError("");
    try {
      const { data } = await donate({ campaignId: Number(id), amount: Number(amount), paymentReference: paymentRef.current });
      setDonateOpen(false);
      setNotice(
        data.status === "SUCCESS"
          ? `Thank you. Your donation of ${formatCurrency(data.amount)} was received.`
          : "The payment did not go through. Nothing was charged."
      );
      await load();
    } catch (err) {
      setDonateError(errorMessage(err, "Could not complete the donation"));
    } finally {
      setDonating(false);
    }
  };

  const submitExpense = async (e) => {
    e.preventDefault();
    const problem = amountError(expense.amount, 0.01);
    if (problem) return setExpenseError(problem);
    if (!expense.description.trim()) return setExpenseError("Describe what the money was spent on");
    setSavingExpense(true);
    setExpenseError("");
    try {
      await addExpense({ campaignId: Number(id), amount: Number(expense.amount), description: expense.description, receiptUrl: expense.receiptUrl });
      setExpense({ amount: "", description: "", receiptUrl: "" });
      await load();
    } catch (err) {
      setExpenseError(errorMessage(err));
    } finally {
      setSavingExpense(false);
    }
  };

  const removeExpense = async (expenseId) => {
    try {
      await deleteExpense(expenseId);
      await load();
    } catch (err) {
      setNotice(errorMessage(err));
    }
  };

  const close = async () => {
    if (!window.confirm("Close this campaign? It will stop accepting donations.")) return;
    try {
      await closeCampaign(id);
      await load();
    } catch (err) {
      setNotice(errorMessage(err));
    }
  };

  if (loading) return <Loader label="Loading campaign" />;
  if (error) return (
    <div className="space-y-4">
      <Alert>{error}</Alert>
      <Link to="/" className="text-tide underline">Back to campaigns</Link>
    </div>
  );

  const left = daysLeft(campaign.endDate);
  const canDonate = campaign.status === "ACTIVE";

  return (
    <article className="space-y-8">
      <Alert tone="success">{notice}</Alert>

      <header className="grid gap-6 md:grid-cols-[1.5fr_1fr]">
        <div>
          {campaign.imageUrl && (
            <img src={campaign.imageUrl} alt="" className="mb-4 max-h-80 w-full rounded-lg object-cover" />
          )}
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={campaign.status} />
            <span className="text-sm text-ink/60">Started by {campaign.creatorName}</span>
          </div>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{campaign.title}</h1>
          <p className="mt-4 max-w-prose whitespace-pre-line text-ink/80">{campaign.description}</p>
        </div>

        <aside className="h-fit space-y-4 rounded-lg border border-rule bg-white p-5">
          <div>
            <p className="num font-display text-3xl font-bold">{formatCurrency(campaign.raisedAmount)}</p>
            <p className="num text-sm text-ink/60">raised of {formatCurrency(campaign.targetAmount)}</p>
          </div>
          <ProgressBar percent={campaign.progressPercent} />
          <p className="text-sm text-ink/70">
            {campaign.donorCount} {campaign.donorCount === 1 ? "donor" : "donors"}
            {canDonate && left !== null ? `, ${left} days left` : `, ended ${formatDate(campaign.endDate)}`}
          </p>
          {canDonate ? (
            <Button className="w-full" onClick={openDonate}>Donate</Button>
          ) : (
            <p className="rounded-md bg-paper p-3 text-sm text-ink/70">This campaign is no longer accepting donations.</p>
          )}
        </aside>
      </header>

      <section aria-labelledby="ledger-heading" className="grid gap-8 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <h2 id="ledger-heading" className="mb-3 text-xl font-bold">Funds</h2>
          <LedgerSummary raised={campaign.raisedAmount} spent={campaign.spentAmount} remaining={campaign.remainingFunds} />
        </div>
        <div>
          <h2 className="mb-3 text-xl font-bold">Where the money went</h2>
          {expenses.length === 0 ? (
            <p className="text-ink/60">No expenses recorded yet.</p>
          ) : (
            <ul className="num">
              {expenses.map((x) => (
                <li key={x.id} className="ledger-row">
                  <div>
                    <p>{x.description}</p>
                    <p className="text-xs text-ink/60">
                      {formatDate(x.createdAt)}
                      {x.receiptUrl && (
                        <> &middot; <a href={x.receiptUrl} target="_blank" rel="noreferrer" className="text-tide underline">Receipt</a></>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">&minus; {formatCurrency(x.amount)}</span>
                    {isOwner && (
                      <button onClick={() => removeExpense(x.id)} className="text-xs text-danger underline" aria-label={`Delete expense ${x.description}`}>
                        Delete
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {isOwner && (
        <section aria-labelledby="manage-heading" className="space-y-6 rounded-lg border border-rule bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="manage-heading" className="text-xl font-bold">Manage this campaign</h2>
            {campaign.status === "ACTIVE" && <Button variant="secondary" onClick={close}>Close campaign</Button>}
          </div>

          <form onSubmit={submitExpense} className="grid gap-3 sm:grid-cols-[140px_1fr_1fr_auto] sm:items-end" noValidate>
            <div>
              <label htmlFor="exp-amount" className="label">Amount</label>
              <input id="exp-amount" type="number" min="0" step="0.01" className="input" value={expense.amount} onChange={(e) => setExpense({ ...expense, amount: e.target.value })} />
            </div>
            <div>
              <label htmlFor="exp-desc" className="label">What was it for</label>
              <input id="exp-desc" className="input" value={expense.description} onChange={(e) => setExpense({ ...expense, description: e.target.value })} />
            </div>
            <div>
              <label htmlFor="exp-receipt" className="label">Receipt link (optional)</label>
              <input id="exp-receipt" type="url" className="input" value={expense.receiptUrl} onChange={(e) => setExpense({ ...expense, receiptUrl: e.target.value })} />
            </div>
            <Button type="submit" loading={savingExpense}>Record expense</Button>
            {expenseError && <div className="sm:col-span-4"><Alert>{expenseError}</Alert></div>}
          </form>

          <div>
            <h3 className="mb-2 text-lg font-bold">Donations received</h3>
            {donations.length === 0 ? (
              <p className="text-ink/60">No donations yet.</p>
            ) : (
              <ul className="num">
                {donations.map((d) => (
                  <li key={d.id} className="ledger-row">
                    <div>
                      <p>{d.donorName}</p>
                      <p className="text-xs text-ink/60">{formatDate(d.donatedAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={d.status} />
                      <span className="font-semibold">+ {formatCurrency(d.amount)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <Modal open={donateOpen} title="Donate to this campaign" onClose={() => setDonateOpen(false)}>
        <form onSubmit={submitDonation} className="space-y-4" noValidate>
          <Alert>{donateError}</Alert>
          <div>
            <label htmlFor="amount" className="label">Amount in rupees</label>
            <input id="amount" type="number" min="1" inputMode="numeric" className="input" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Quick amounts">
            {quick.map((q) => (
              <button type="button" key={q} onClick={() => setAmount(String(q))} className="rounded-full border border-rule px-3 py-1 text-sm hover:bg-paper">
                {formatCurrency(q)}
              </button>
            ))}
          </div>
          <Button type="submit" loading={donating} className="w-full">
            {amount ? `Donate ${formatCurrency(amount)}` : "Donate"}
          </Button>
        </form>
      </Modal>
    </article>
  );
}
