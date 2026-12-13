import { useState } from "react";
import api, { errMsg, money } from "../../api";
import { Empty, ErrorBox, Field, FoodImage, Loader, Modal, StatusBadge } from "../../components/ui";
import { useFetch } from "../../hooks";

export default function Foods() {
  const { data, loading, error, reload } = useFetch("/foods/");
  const cats = useFetch("/categories/");
  const [edit, setEdit] = useState(null);
  const [msg, setMsg] = useState("");

  const save = async (form, file) => {
    const body = new FormData();
    ["name", "description", "category", "price"].forEach((k) => body.append(k, form[k]));
    body.append("is_available", form.is_available);
    if (file) body.append("image", file);
    if (form.id) await api.patch(`/foods/${form.id}/`, body); else await api.post("/foods/", body);
    setEdit(null); reload(true);
  };
  const act = async (fn) => { setMsg(""); try { await fn(); reload(true); } catch (e) { setMsg(errMsg(e)); } };

  return (
    <>
      <div className="row between">
        <h1>Food items</h1>
        <button className="btn" disabled={!cats.data?.length} onClick={() => setEdit({ name: "", description: "", category: cats.data[0].id, price: "", is_available: true })}>Add food item</button>
      </div>
      {cats.data?.length === 0 && <p className="hint">Create a category first.</p>}
      {loading ? <Loader /> : <ErrorBox message={error} onRetry={reload} />}
      <ErrorBox message={msg} />
      {data?.length === 0 && <Empty>No food items yet.</Empty>}
      {data?.length > 0 && (
        <div className="card table-wrap"><table>
          <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Availability</th><th></th></tr></thead>
          <tbody>{data.map((f) => (
            <tr key={f.id}>
              <td><FoodImage food={f} className="thumb" /></td><td>{f.name}</td><td>{f.category_name}</td><td>{money(f.price)}</td>
              <td><button className="linklike" onClick={() => act(() => api.post(`/foods/${f.id}/toggle_availability/`))} title="Click to change"><StatusBadge value={f.is_available ? "paid" : "cancelled"} label={f.is_available ? "Available" : "Unavailable"} /></button></td>
              <td className="actions">
                <button className="btn ghost small" onClick={() => setEdit(f)}>Edit</button>
                <button className="btn danger small" onClick={() => window.confirm(`Delete “${f.name}”?`) && act(() => api.delete(`/foods/${f.id}/`))}>Delete</button>
              </td>
            </tr>))}</tbody>
        </table></div>
      )}
      {edit && <FoodForm initial={edit} cats={cats.data || []} onSave={save} onClose={() => setEdit(null)} />}
    </>
  );
}

function FoodForm({ initial, cats, onSave, onClose }) {
  const [f, setF] = useState(initial);
  const [file, setFile] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { await onSave(f, file); } catch (x) { setErr(errMsg(x)); setBusy(false); }
  };
  return (
    <Modal title={f.id ? "Edit food item" : "Add food item"} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <ErrorBox message={err} />
        <Field label="Name"><input required autoFocus value={f.name} onChange={set("name")} /></Field>
        <Field label="Description"><textarea rows={3} value={f.description} onChange={set("description")} /></Field>
        <div className="two">
          <Field label="Category"><select required value={f.category} onChange={set("category")}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label="Price (৳)"><input required type="number" min="0.01" step="0.01" value={f.price} onChange={set("price")} /></Field>
        </div>
        <Field label="Image"><input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} /></Field>
        <label className="check"><input type="checkbox" checked={f.is_available} onChange={(e) => setF({ ...f, is_available: e.target.checked })} /> Available to order</label>
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save food item"}</button>
      </form>
    </Modal>
  );
}
