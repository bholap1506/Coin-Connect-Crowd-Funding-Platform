import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import Alert from "../components/Alert";
import useAuth from "../hooks/useAuth";
import { errorMessage, isEmail, passwordError } from "../utils/validators";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", asCreator: true });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Enter your name");
    if (!isEmail(form.email)) return setError("Enter a valid email address");
    const pw = passwordError(form.password);
    if (pw) return setError(pw);
    setBusy(true);
    setError("");
    try {
      await register(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Could not create the account"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <h1 className="text-2xl font-bold">Create your account</h1>
      <Alert>{error}</Alert>
      <div>
        <label htmlFor="name" className="label">Name</label>
        <input id="name" autoComplete="name" className="input" value={form.name} onChange={set("name")} />
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" type="email" autoComplete="email" className="input" value={form.email} onChange={set("email")} />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" type="password" autoComplete="new-password" className="input" value={form.password} onChange={set("password")} />
        <p className="mt-1 text-xs text-ink/60">At least 8 characters.</p>
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" checked={form.asCreator} onChange={set("asCreator")} />
        <span>I want to start fundraising campaigns, not only donate.</span>
      </label>
      <Button type="submit" loading={busy} className="w-full">Create account</Button>
      <p className="text-center text-sm text-ink/70">
        Already registered? <Link to="/login" className="font-medium text-tide underline">Log in</Link>
      </p>
    </form>
  );
}
