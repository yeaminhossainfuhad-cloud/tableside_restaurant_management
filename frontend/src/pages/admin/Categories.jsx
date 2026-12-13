import { useState } from "react";
import api, { errMsg } from "../../api";
import { Empty, ErrorBox, Field, Loader, Modal } from "../../components/ui";
import { useFetch } from "../../hooks";

export default function Categories() {
  const { data, loading, error, reload } = useFetch("/categories/");
  const [edit, setEdit] = useState(null); // {} = new
  const [msg, setMsg] = useState("");

  const save = async (form) => {
    if (form.id) await api.put(`/categories/${form.id}/`, form); else await api.post("/categories/", form);
    setEdit(null); reload(true);
  };
  const del = async (c) => {
    if (!window.confirm(`Delete “${c.name}”?`)) return;
    setMsg("");
    try { await api.delete(`/categories/${c.id}/`); reload(true); } catch (e) { setMsg(errMsg(e)); }
  };

  return (
    <>
      <div className="row between"><h1>Categories</h1><button className="btn" onClick={() => setEdit({ name: "", description: "" })}>Add category</button></div>
      {loading ? <Loader /> : <ErrorBox message={error || msg} onRetry={reload} />}
      {!error && msg && <ErrorBox message={msg} />}
      {data?.length === 0 && <Empty>No categories yet. Add the first one.</Empty>}
      {data?.length > 0 && (
        <div className="card table-wrap"><table>
          <thead><tr><th>Name</th><th>Description</th><th>Dishes</th><th></th></tr></thead>
          <tbody>{data.map((c) => (
            <tr key={c.id}><td>{c.name}</td><td>{c.description}</td><td>{c.food_count}</td>
              <td className="actions"><button className="btn ghost small" onClick={() => setEdit(c)}>Edit</button><button className="btn danger small" onClick={() => del(c)}>Delete</button></td></tr>))}</tbody>
        </table></div>
      )}
      {edit && <CategoryForm initial={edit} onSave={save} onClose={() => setEdit(null)} />}
    </>
  );
}

function CategoryForm({ initial, onSave, onClose }) {
  const [f, setF] = useState(initial);
  const [err, setErr] = useState("");
  const submit = async (e) => { e.preventDefault(); try { await onSave(f); } catch (x) { setErr(errMsg(x)); } };
  return (
    <Modal title={f.id ? "Edit category" : "Add category"} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <ErrorBox message={err} />
        <Field label="Name"><input required autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Description"><input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <button className="btn">Save category</button>
      </form>
    </Modal>
  );
}
