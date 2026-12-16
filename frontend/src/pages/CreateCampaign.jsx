import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Alert from "../components/Alert";
import Button from "../components/Button";
import { createCampaign } from "../services/campaignService";
import { amountError, errorMessage } from "../utils/validators";

const today = () => new Date().toISOString().slice(0, 10);

export default function CreateCampaign() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "", description: "", targetAmount: "", imageUrl: "", startDate: today(), endDate: "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Give your campaign a title";
    if (!form.description.trim()) e.description = "Tell people what the money is for";
    const a = amountError(form.targetAmount);
    if (a) e.targetAmount = a;
    if (!form.endDate) e.endDate = "Choose an end date";
    else if (form.endDate < form.startDate) e.endDate = "End date must be after the start date";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setError("");
    try {
      const { data } = await createCampaign({ ...form, targetAmount: Number(form.targetAmount) });
      navigate(`/campaigns/${data.id}`);
    } catch (err) {
      setError(errorMessage(err, "Could not create the campaign"));
    } finally {
      setBusy(false);
    }
  };

  const field = (k) => `input ${errors[k] ? "input-error" : ""}`;

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-5" noValidate>
      <h1 className="text-3xl font-bold">Start a campaign</h1>
      <Alert>{error}</Alert>
      <div>
        <label htmlFor="title" className="label">Title</label>
        <input id="title" className={field("title")} value={form.title} onChange={set("title")} maxLength={200} />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>
      <div>
        <label htmlFor="description" className="label">Description</label>
        <textarea id="description" rows={6} className={field("description")} value={form.description} onChange={set("description")} />
        {errors.description && <p className="field-error">{errors.description}</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="target" className="label">Fundraising target (rupees)</label>
          <input id="target" type="number" min="1" className={field("targetAmount")} value={form.targetAmount} onChange={set("targetAmount")} />
          {errors.targetAmount && <p className="field-error">{errors.targetAmount}</p>}
        </div>
        <div>
          <label htmlFor="image" className="label">Image link (optional)</label>
          <input id="image" type="url" className="input" value={form.imageUrl} onChange={set("imageUrl")} />
        </div>
        <div>
          <label htmlFor="start" className="label">Start date</label>
          <input id="start" type="date" className="input" value={form.startDate} onChange={set("startDate")} />
        </div>
        <div>
          <label htmlFor="end" className="label">End date</label>
          <input id="end" type="date" className={field("endDate")} value={form.endDate} min={form.startDate} onChange={set("endDate")} />
          {errors.endDate && <p className="field-error">{errors.endDate}</p>}
        </div>
      </div>
      <Button type="submit" loading={busy}>Create campaign</Button>
    </form>
  );
}
