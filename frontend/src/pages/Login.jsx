import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import Alert from "../components/Alert";
import useAuth from "../hooks/useAuth";
import { errorMessage, isEmail } from "../utils/validators";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!isEmail(form.email)) return setError("Enter a valid email address");
    if (!form.password) return setError("Enter your password");
    setBusy(true);
    setError("");
    try {
      await login(form.email, form.password);
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Could not log in"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <h1 className="text-2xl font-bold">Log in</h1>
      <Alert>{error}</Alert>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" type="email" autoComplete="email" className="input" value={form.email} onChange={set("email")} />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" type="password" autoComplete="current-password" className="input" value={form.password} onChange={set("password")} />
      </div>
      <Button type="submit" loading={busy} className="w-full">Log in</Button>
      <p className="text-center text-sm text-ink/70">
        New here? <Link to="/register" className="font-medium text-tide underline">Create an account</Link>
      </p>
    </form>
  );
}
