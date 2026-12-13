import { Link } from "react-router-dom";
import { money, when } from "../../api";
import { Empty, ErrorBox, Loader, StatusBadge } from "../../components/ui";
import { useFetch } from "../../hooks";

export default function MyOrders() {
  const { data, loading, error, reload } = useFetch("/orders/");
  return (
    <div className="page">
      <h1>My orders</h1>
      {loading ? <Loader /> : <ErrorBox message={error} onRetry={reload} />}
      {data?.length === 0 && <Empty>No orders yet. <Link to="/menu">Place your first order</Link></Empty>}
      {data?.length > 0 && (
        <div className="table-wrap card">
          <table>
            <thead><tr><th>Order</th><th>Placed</th><th>Total</th><th>Status</th><th>Payment</th><th></th></tr></thead>
            <tbody>
              {data.map((o) => (
                <tr key={o.id}>
                  <td data-label="Order">{o.order_number}</td>
                  <td data-label="Placed">{when(o.created_at)}</td>
                  <td data-label="Total">{money(o.total_amount)}</td>
                  <td data-label="Status"><StatusBadge value={o.status} /></td>
                  <td data-label="Payment"><StatusBadge value={o.payment.status} /></td>
                  <td><Link to={`/orders/${o.id}`}>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
