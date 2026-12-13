import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { errMsg, money } from "../api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { FoodImage } from "./ui";

export default function FoodCard({ food }) {
  const { user } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();
  const [state, setState] = useState({ busy: false, msg: "" });

  const onAdd = async () => {
    if (!user) return navigate("/login", { state: { from: "/menu" } });
    setState({ busy: true, msg: "" });
    try { await add(food.id, 1); setState({ busy: false, msg: "Added to cart" }); }
    catch (e) { setState({ busy: false, msg: errMsg(e) }); }
    setTimeout(() => setState((s) => ({ ...s, msg: "" })), 2500);
  };

  return (
    <article className="card food">
      <Link to={`/menu/${food.id}`}><FoodImage food={food} /></Link>
      <div className="food-body">
        <h3><Link to={`/menu/${food.id}`}>{food.name}</Link></h3>
        <p className="muted">{food.category_name}</p>
        <div className="row between">
          <strong className="price">{money(food.price)}</strong>
          {user?.role !== "admin" && user?.role !== "staff" && (
            <button className="btn small" onClick={onAdd} disabled={state.busy}>{user ? "Add to cart" : "Log in to order"}</button>
          )}
        </div>
        {state.msg && <p className="hint" role="status">{state.msg}</p>}
      </div>
    </article>
  );
}
