import { Link } from "react-router-dom";
import { money, when } from "../../api";
import { Empty, ErrorBox, Loader, StatusBadge } from "../../components/ui";
import { useFetch } from "../../hooks";

export default function Dashboard() {
  const { data: d, loading, error, reload } = useFetch("/dashboard/");
  if (loading) return <Loader />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const cards = [
    ["Food items", d.total_food_items], ["Categories", d.total_categories], ["Customers", d.total_customers],
    ["Total orders", d.total_orders], ["Today’s orders", d.todays_orders], ["Total sales", money(d.total_sales)],
  ];
  const max = Math.max(1, ...Object.values(d.orders_by_status));

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        {cards.map(([label, v]) => <div className="card stat" key={label}><strong>{v}</strong><span className="muted">{label}</span></div>)}
      </div>
      <p className="muted">Sales count every order except cancelled ones.</p>

      <div className="split">
        <div className="card">
          <h2>Recent orders</h2>
          {d.recent_orders.length === 0 ? <Empty>No orders yet.</Empty> : (
            <div className="table-wrap"><table>
              <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Placed</th></tr></thead>
              <tbody>{d.recent_orders.map((o) => (
                <tr key={o.id}>
                  <td><Link to={`/admin/orders/${o.id}`}>{o.order_number}</Link></td><td>{o.customer_name}</td>
                  <td>{money(o.total_amount)}</td><td><StatusBadge value={o.status} /></td><td>{when(o.created_at)}</td>
                </tr>))}</tbody>
            </table></div>
          )}
        </div>
        <div className="card">
          <h2>Orders by status</h2>
          {Object.entries(d.orders_by_status).map(([s, n]) => (
            <div className="bar-row" key={s}><span>{s}</span><div className="bar"><i style={{ width: `${(n / max) * 100}%` }} /></div><b>{n}</b></div>
          ))}
        </div>
      </div>
    </>
  );
}
