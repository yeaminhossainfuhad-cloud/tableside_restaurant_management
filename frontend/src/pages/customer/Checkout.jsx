import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errMsg, money } from "../../api";
import { Empty, ErrorBox, Field } from "../../components/ui";
import { useCart } from "../../context/CartContext";

const METHODS = [["cash", "Cash", "Pay at the restaurant"], ["card", "Card", "Pay online (simulated)"], ["mobile_banking", "Mobile banking", "Pay online (simulated)"]];

export default function Checkout() {
  const { cart, refresh } = useCart();
  const navigate = useNavigate();
  const [method, setMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (cart.items.length === 0) return <div className="page"><Empty>Nothing to check out. <Link to="/menu">Browse the menu</Link></Empty></div>;

  const place = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const { data } = await api.post("/orders/", { payment_method: method, notes });
      await refresh();
      navigate(`/orders/${data.id}`, { replace: true });
    } catch (err) { setError(errMsg(err)); setBusy(false); }
  };

  return (
    <div className="page">
      <h1>Checkout</h1>
      <div className="split">
        <form className="card form" onSubmit={place}>
          <ErrorBox message={error} />
          <fieldset>
            <legend>Payment method</legend>
            {METHODS.map(([v, label, sub]) => (
              <label key={v} className={`option ${method === v ? "on" : ""}`}>
                <input type="radio" name="method" value={v} checked={method === v} onChange={() => setMethod(v)} />
                <span><strong>{label}</strong><small className="muted">{sub}</small></span>
              </label>
            ))}
          </fieldset>
          <Field label="Notes for the kitchen (optional)"><input maxLength={255} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Allergies, spice level, table number…" /></Field>
          <button className="btn" disabled={busy}>{busy ? "Placing order…" : `Place order · ${money(cart.total)}`}</button>
        </form>
        <aside className="card summary">
          <h2>Your order</h2>
          {cart.items.map((i) => (
            <div className="row between" key={i.id}><span>{i.quantity} × {i.food.name}</span><span>{money(i.subtotal)}</span></div>
          ))}
          <div className="row between total"><span>Total</span><span>{money(cart.total)}</span></div>
          <p className="muted">The final total is confirmed by the server when you place the order.</p>
        </aside>
      </div>
    </div>
  );
}
