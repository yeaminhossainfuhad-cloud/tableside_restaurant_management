import { useState } from "react";
import api, { errMsg } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { Empty, ErrorBox, Field, Loader, Modal, StatusBadge } from "../../components/ui";
import { useFetch } from "../../hooks";

const STATUS = [["available", "Available"], ["reserved", "Reserved"], ["occupied", "Occupied"]];
const tone = { available: "paid", reserved: "preparing", occupied: "cancelled" };

export default function Tables() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const { data, loading, error, reload } = useFetch("/tables/");
  const [edit, setEdit] = useState(null);
  const [msg, setMsg] = useState("");

  const save = async (f) => {
    if (f.id) await api.put(`/tables/${f.id}/`, f); else await api.post("/tables/", f);
    setEdit(null); reload(true);
  };
  const act = async (fn) => { setMsg(""); try { await fn(); reload(true); } catch (e) { setMsg(errMsg(e)); } };

  return (
    <>
      <div className="row between"><h1>Tables</h1>{isAdmin && <button className="btn" onClick={() => setEdit({ number: "", capacity: 2, status: "available" })}>Add table</button>}</div>
      {loading ? <Loader /> : <ErrorBox message={error} onRetry={reload} />}
      <ErrorBox message={msg} />
      {data?.length === 0 && <Empty>No tables yet.</Empty>}
      <div className="grid tables">
        {data?.map((t) => (
          <div className="card table-card" key={t.id}>
            <h3>Table {t.number}</h3>
            <p className="muted">Seats {t.capacity}</p>
            <StatusBadge value={tone[t.status]} label={STATUS.find(([v]) => v === t.status)[1]} />
            {isAdmin && (
              <>
                <select aria-label={`Status of table ${t.number}`} value={t.status} onChange={(e) => act(() => api.patch(`/tables/${t.id}/`, { status: e.target.value }))}>
                  {STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <div className="row">
                  <button className="btn ghost small" onClick={() => setEdit(t)}>Edit</button>
                  <button className="btn danger small" onClick={() => window.confirm(`Delete table ${t.number}?`) && act(() => api.delete(`/tables/${t.id}/`))}>Delete</button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
      {edit && <TableForm initial={edit} onSave={save} onClose={() => setEdit(null)} />}
    </>
  );
}

function TableForm({ initial, onSave, onClose }) {
  const [f, setF] = useState(initial);
  const [err, setErr] = useState("");
  const submit = async (e) => { e.preventDefault(); try { await onSave(f); } catch (x) { setErr(errMsg(x)); } };
  return (
    <Modal title={f.id ? "Edit table" : "Add table"} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <ErrorBox message={err} />
        <div className="two">
          <Field label="Table number"><input required type="number" min="1" value={f.number} onChange={(e) => setF({ ...f, number: e.target.value })} /></Field>
          <Field label="Seating capacity"><input required type="number" min="1" value={f.capacity} onChange={(e) => setF({ ...f, capacity: e.target.value })} /></Field>
        </div>
        <Field label="Status"><select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>{STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
        <button className="btn">Save table</button>
      </form>
    </Modal>
  );
}
