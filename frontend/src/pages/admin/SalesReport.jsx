import { useState } from "react";
import { money } from "../../api";
import { Empty, ErrorBox, Loader } from "../../components/ui";
import { useFetch } from "../../hooks";

export default function SalesReport() {
  const [days, setDays] = useState(30);
  const { data: r, loading, error, reload } = useFetch(`/reports/sales/?days=${days}`);
  const max = Math.max(1, ...(r?.daily || []).map((d) => Number(d.sales)));
  return (
    <>
      <div className="row between wrap">
        <h1>Sales report</h1>
        <select aria-label="Period" value={days} onChange={(e) => setDays(e.target.value)}>
          <option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option>
        </select>
      </div>
      {loading ? <Loader /> : <ErrorBox message={error} onRetry={reload} />}
      {r && (
        <>
          <div className="stats">
            <div className="card stat"><strong>{money(r.total_sales)}</strong><span className="muted">Sales</span></div>
            <div className="card stat"><strong>{r.sales_orders}</strong><span className="muted">Orders counted</span></div>
            <div className="card stat"><strong>{r.cancelled_orders}</strong><span className="muted">Cancelled (not counted)</span></div>
          </div>
          <div className="split">
            <div className="card">
              <h2>Daily sales</h2>
              {r.daily.length === 0 ? <Empty>No sales in this period.</Empty> : r.daily.map((d) => (
                <div className="bar-row" key={d.day}><span>{d.day.slice(5)}</span><div className="bar"><i style={{ width: `${(Number(d.sales) / max) * 100}%` }} /></div><b>{money(d.sales)}</b></div>
              ))}
            </div>
            <div className="card">
              <h2>Top dishes</h2>
              {r.top_foods.length === 0 ? <Empty>Nothing sold yet.</Empty> : (
                <table><thead><tr><th>Dish</th><th className="num">Sold</th><th className="num">Revenue</th></tr></thead>
                  <tbody>{r.top_foods.map((f) => <tr key={f.food_name}><td>{f.food_name}</td><td className="num">{f.sold}</td><td className="num">{money(f.revenue)}</td></tr>)}</tbody></table>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
