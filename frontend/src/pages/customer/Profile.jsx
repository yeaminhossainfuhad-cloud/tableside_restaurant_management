import { useState } from "react";
import api, { errMsg } from "../../api";
import { ErrorBox, Field } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ first_name: user.first_name, last_name: user.last_name, email: user.email, phone: user.phone, address: user.address });
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg({ type: "", text: "" });
    try { setUser((await api.patch("/me/", form)).data); setMsg({ type: "ok", text: "Profile saved." }); }
    catch (err) { setMsg({ type: "error", text: errMsg(err) }); }
    setBusy(false);
  };

  return (
    <div className="page narrow">
      <h1>My profile</h1>
      <form className="card form" onSubmit={save}>
        {msg.type === "error" ? <ErrorBox message={msg.text} /> : msg.text && <p className="hint" role="status">{msg.text}</p>}
        <p className="muted">Signed in as <strong>{user.username}</strong></p>
        <div className="two">
          <Field label="First name"><input value={form.first_name} onChange={set("first_name")} /></Field>
          <Field label="Last name"><input value={form.last_name} onChange={set("last_name")} /></Field>
        </div>
        <Field label="Email"><input type="email" required value={form.email} onChange={set("email")} /></Field>
        <Field label="Phone"><input value={form.phone} onChange={set("phone")} /></Field>
        <Field label="Address"><input value={form.address} onChange={set("address")} /></Field>
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
      </form>
    </div>
  );
}
