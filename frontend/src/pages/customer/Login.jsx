import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { errMsg } from "../../api";
import { ErrorBox, Field } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const u = await login(form);
      const home = u.role === "customer" ? "/menu" : u.role === "staff" ? "/admin/orders" : "/admin";
      navigate(u.role === "customer" && location.state?.from ? location.state.from : home, { replace: true });
    } catch (err) { setError(errMsg(err)); }
    setBusy(false);
  };

  return (
    <div className="page narrow">
      <h1>Log in</h1>
      <form className="card form" onSubmit={submit}>
        <ErrorBox message={error} />
        <Field label="Username"><input required autoFocus value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></Field>
        <Field label="Password"><input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
        <button className="btn" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
        <p className="muted">New here? <Link to="/register">Create an account</Link></p>
      </form>
    </div>
  );
}
