import { useState } from "react";
import api, { errMsg, money, when } from "../../api";
import { Empty, ErrorBox, Loader, StatusBadge } from "../../components/ui";
import { useFetch } from "../../hooks";

export default function Customers() {
  const { data, loading, error, reload } = useFetch("/customers/");
  const [msg, setMsg] = useState("");
  const toggle = async (c) => { setMsg(""); try { await api.post(`/customers/${c.id}/toggle_active/`); reload(true); } catch (e) { setMsg(errMsg(e)); } };
  return (
    <>
      <h1>Customers</h1>
      {loading ? <Loader /> : <ErrorBox message={error} onRetry={reload} />}
      <ErrorBox message={msg} />
      {data?.length === 0 && <Empty>No customers have registered yet.</Empty>}
      {data?.length > 0 && (
        <div className="card table-wrap"><table>
          <thead><tr><th>Name</th><th>Contact</th><th>Joined</th><th>Orders</th><th>Spent</th><th>Account</th></tr></thead>
          <tbody>{data.map((c) => (
            <tr key={c.id}>
              <td>{`${c.first_name} ${c.last_name}`.trim() || c.username}<br /><small className="muted">@{c.username}</small></td>
              <td>{c.email}<br /><small className="muted">{c.phone}</small></td>
              <td>{when(c.date_joined)}</td><td>{c.order_count}</td><td>{money(c.total_spent)}</td>
              <td><button className="linklike" onClick={() => toggle(c)} title="Click to change"><StatusBadge value={c.is_active ? "paid" : "cancelled"} label={c.is_active ? "Active" : "Disabled"} /></button></td>
            </tr>))}</tbody>
        </table></div>
      )}
    </>
  );
}
