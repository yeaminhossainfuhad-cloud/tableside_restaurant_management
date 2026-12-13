import { useState } from "react";
import FoodCard from "../../components/FoodCard";
import { Empty, ErrorBox, Loader } from "../../components/ui";
import { useFetch } from "../../hooks";

export default function Menu() {
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const cats = useFetch("/categories/");
  const q = new URLSearchParams({ ...(category && { category }), ...(search && { search }) }).toString();
  const foods = useFetch(`/foods/?${q}`);

  return (
    <div className="page">
      <h1>Menu</h1>
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter by category">
          <button className={`chip ${category === "" ? "on" : ""}`} onClick={() => setCategory("")}>All</button>
          {cats.data?.map((c) => (
            <button key={c.id} className={`chip ${String(c.id) === String(category) ? "on" : ""}`} onClick={() => setCategory(c.id)}>{c.name}</button>
          ))}
        </div>
        <input className="search" type="search" placeholder="Search dishes" aria-label="Search dishes" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {foods.loading ? <Loader /> : <ErrorBox message={foods.error} onRetry={foods.reload} />}
      {!foods.loading && !foods.error && foods.data?.length === 0 && <Empty>No dishes match. Try another category or search.</Empty>}
      <div className="grid">{foods.data?.map((f) => <FoodCard key={f.id} food={f} />)}</div>
    </div>
  );
}
