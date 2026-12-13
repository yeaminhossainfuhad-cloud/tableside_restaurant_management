import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { errMsg } from "../../api";
import { ErrorBox, Field } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", first_name: "", last_name: "", phone: "", address: "", password: "", password2: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password2) return setError("The two passwords do not match.");
    setBusy(true); setError("");
    try { await register(form); navigate("/menu", { replace: true }); }
    catch (err) { setError(errMsg(err)); }
    setBusy(false);
  };

  return (
    <div className="page narrow">
      <h1>Create your account</h1>
      <form className="card form" onSubmit={submit}>
        <ErrorBox message={error} />
        <div className="two">
          <Field label="First name"><input value={form.first_name} onChange={set("first_name")} /></Field>
          <Field label="Last name"><input value={form.last_name} onChange={set("last_name")} /></Field>
        </div>
        <Field label="Username"><input required value={form.username} onChange={set("username")} /></Field>
        <Field label="Email"><input required type="email" value={form.email} onChange={set("email")} /></Field>
        <Field label="Phone"><input value={form.phone} onChange={set("phone")} /></Field>
        <Field label="Address"><input value={form.address} onChange={set("address")} /></Field>
        <div className="two">
          <Field label="Password (8+ characters)"><input required type="password" minLength={8} value={form.password} onChange={set("password")} /></Field>
          <Field label="Repeat password"><input required type="password" value={form.password2} onChange={set("password2")} /></Field>
        </div>
        <button className="btn" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
        <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
