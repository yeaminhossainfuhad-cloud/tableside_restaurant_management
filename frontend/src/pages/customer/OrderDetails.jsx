import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errMsg, money, when } from "../../api";
import { ErrorBox, Loader, StatusBadge } from "../../components/ui";
import { useFetch } from "../../hooks";

const STEPS = ["pending", "confirmed", "preparing", "ready", "completed"];
const NEXT = { pending: "confirmed", confirmed: "preparing", preparing: "ready", ready: "completed" };

/** Shared by customers (/orders/:id) and admin/staff (/admin/orders/:id). */
export default function OrderDetails({ admin = false }) {
  const { id } = useParams();
  const { data: order, loading, error, reload, setData } = useFetch(`/orders/${id}/`);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // Customers see status changes without refreshing the page.
  useEffect(() => {
    if (admin) return;
    const t = setInterval(() => reload(true), 15000);
    return () => clearInterval(t);
  }, [admin, reload]);

  if (loading) return <Loader />;
  if (error) return <div className="page"><ErrorBox message={error} onRetry={reload} /></div>;

  const call = async (fn) => {
    setBusy(true); setMsg("");
    try { setData((await fn()).data); } catch (e) { setMsg(errMsg(e)); }
    setBusy(false);
  };
  const setStatus = (status) => call(() => api.patch(`/orders/${id}/status/`, { status }));
  const pay = () => call(() => api.post(`/orders/${id}/pay/`, { method: order.payment.method }));
  const setPayment = (body) => call(() => api.patch(`/orders/${id}/payment/`, body));

  const idx = STEPS.indexOf(order.status);
  const final = ["completed", "cancelled"].includes(order.status);
  const onlinePay = ["card", "mobile_banking"].includes(order.payment.method);
  const back = admin ? "/admin/orders" : "/orders";

  return (
    <div className={admin ? "" : "page"}>
      <p><Link to={back}>← Back to orders</Link></p>
      <div className="row between wrap">
        <h1>{order.order_number}</h1>
        <StatusBadge value={order.status} label={order.status_display} />
      </div>
      <p className="muted">{when(order.created_at)}{admin && ` · ${order.customer_name}${order.customer_phone ? ` · ${order.customer_phone}` : ""}`}</p>
      <ErrorBox message={msg} />

      {order.status === "cancelled" ? (
        <div className="alert error">This order was cancelled.</div>
      ) : (
        <ol className="steps" aria-label="Order progress">
          {STEPS.map((s, i) => <li key={s} className={i <= idx ? "done" : ""} aria-current={i === idx ? "step" : undefined}>{s}</li>)}
        </ol>
      )}

      <div className="split">
        <div className="card bill">
          <h2>Bill</h2>
          <table>
            <thead><tr><th>Item</th><th className="num">Price</th><th className="num">Qty</th><th className="num">Amount</th></tr></thead>
            <tbody>
              {order.items.map((i) => (
                <tr key={i.id}><td>{i.food_name}</td><td className="num">{money(i.unit_price)}</td><td className="num">{i.quantity}</td><td className="num">{money(i.subtotal)}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="row between"><span>Subtotal</span><span>{money(order.total_amount)}</span></div>
          <div className="row between total"><span>Total</span><span>{money(order.total_amount)}</span></div>
          {order.notes && <p className="muted">Notes: {order.notes}</p>}
          <button className="btn ghost small no-print" onClick={() => window.print()}>Print bill</button>
        </div>

        <aside className="stack">
          <div className="card summary">
            <h2>Payment</h2>
            <div className="row between"><span>Method</span><strong>{order.payment.method.replace("_", " ")}</strong></div>
            <div className="row between"><span>Status</span><StatusBadge value={order.payment.status} /></div>
            {order.payment.paid_at && <p className="muted">Paid {when(order.payment.paid_at)}</p>}
            {!admin && order.payment.status === "pending" && order.status !== "cancelled" && (
              onlinePay
                ? <button className="btn block" disabled={busy} onClick={pay}>Pay {money(order.total_amount)} now (simulated)</button>
                : <p className="muted">Please pay in cash at the restaurant.</p>
            )}
            {admin && (
              <div className="stack">
                <select aria-label="Payment method" value={order.payment.method} disabled={busy} onChange={(e) => setPayment({ method: e.target.value })}>
                  <option value="cash">Cash</option><option value="card">Card</option><option value="mobile_banking">Mobile banking</option>
                </select>
                {order.payment.status === "pending"
                  ? <button className="btn block" disabled={busy || order.status === "cancelled"} onClick={() => setPayment({ status: "paid" })}>Mark as paid</button>
                  : <button className="btn ghost block" disabled={busy} onClick={() => setPayment({ status: "pending" })}>Mark as pending</button>}
              </div>
            )}
          </div>

          {admin && !final && (
            <div className="card summary">
              <h2>Update status</h2>
              <button className="btn block" disabled={busy} onClick={() => setStatus(NEXT[order.status])}>Move to {NEXT[order.status]}</button>
              <button className="btn danger block" disabled={busy} onClick={() => window.confirm("Cancel this order?") && setStatus("cancelled")}>Cancel order</button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
