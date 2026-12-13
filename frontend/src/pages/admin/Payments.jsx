import { Link } from "react-router-dom";
import { money, when } from "../../api";
import { Empty, ErrorBox, Loader, StatusBadge } from "../../components/ui";
import { useFetch } from "../../hooks";

export default function Payments() {
  const { data, loading, error, reload } = useFetch("/payments/");
  return (
    <>
      <h1>Payments</h1>
      {loading ? <Loader /> : <ErrorBox message={error} onRetry={reload} />}
      {data?.length === 0 && <Empty>No payments yet.</Empty>}
      {data?.length > 0 && (
        <div className="card table-wrap"><table>
          <thead><tr><th>Order</th><th>Customer</th><th>Method</th><th>Amount</th><th>Status</th><th>Paid at</th></tr></thead>
          <tbody>{data.map((p) => (
            <tr key={p.id}>
              <td><Link to={`/admin/orders/${p.order}`}>{p.order_number}</Link></td><td>{p.customer_name}</td>
              <td>{p.method.replace("_", " ")}</td><td>{money(p.amount)}</td><td><StatusBadge value={p.status} /></td>
              <td>{p.paid_at ? when(p.paid_at) : "–"}</td>
            </tr>))}</tbody>
        </table></div>
      )}
    </>
  );
}
