import { useState } from "react";
import { Link } from "react-router-dom";
import { money, when } from "../../api";
import { Empty, ErrorBox, Loader, StatusBadge } from "../../components/ui";
import { useFetch } from "../../hooks";

const STATUSES = ["pending", "confirmed", "preparing", "ready", "completed", "cancelled"];

export default function Orders() {
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useFetch(`/orders/${status ? `?status=${status}` : ""}`);
  return (
    <>
      <div className="row between wrap">
        <h1>Orders</h1>
        <div className="row">
          <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="btn ghost small" onClick={() => reload()}>Refresh</button>
        </div>
      </div>
      {loading ? <Loader /> : <ErrorBox message={error} onRetry={reload} />}
      {data?.length === 0 && <Empty>No orders found.</Empty>}
      {data?.length > 0 && (
        <div className="card table-wrap"><table>
          <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Payment</th><th>Placed</th><th></th></tr></thead>
          <tbody>{data.map((o) => (
            <tr key={o.id}>
              <td>{o.order_number}</td><td>{o.customer_name}</td><td>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
              <td>{money(o.total_amount)}</td><td><StatusBadge value={o.status} /></td>
              <td><StatusBadge value={o.payment.status} /></td><td>{when(o.created_at)}</td>
              <td><Link to={`/admin/orders/${o.id}`}>Open</Link></td>
            </tr>))}</tbody>
        </table></div>
      )}
    </>
  );
}
