import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { errMsg, money } from "../../api";
import { ErrorBox, FoodImage, Loader } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useFetch } from "../../hooks";

export default function FoodDetails() {
  const { id } = useParams();
  const { data: food, loading, error } = useFetch(`/foods/${id}/`);
  const { user } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState({ type: "", text: "" });

  if (loading) return <Loader />;
  if (error) return <div className="page"><ErrorBox message={error.includes("Not found") ? "This dish is not available." : error} /><Link to="/menu">Back to the menu</Link></div>;

  const onAdd = async () => {
    if (!user) return navigate("/login", { state: { from: `/menu/${id}` } });
    try { await add(food.id, qty); setMsg({ type: "ok", text: `Added ${qty} to your cart.` }); }
    catch (e) { setMsg({ type: "error", text: errMsg(e) }); }
  };

  return (
    <div className="page detail">
      <FoodImage food={food} className="big" />
      <div>
        <p className="muted">{food.category_name}</p>
        <h1>{food.name}</h1>
        <p className="lead">{food.description || "No description yet."}</p>
        <p className="price big-price">{money(food.price)}</p>
        {user?.role !== "admin" && user?.role !== "staff" && (
          <div className="row">
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(50, qty + 1))} aria-label="Increase">+</button>
            </div>
            <button className="btn" onClick={onAdd}>{user ? "Add to cart" : "Log in to order"}</button>
          </div>
        )}
        {msg.text && <p className={msg.type === "error" ? "alert error" : "hint"} role="status">{msg.text}</p>}
        <p><Link to="/menu">Back to the menu</Link></p>
      </div>
    </div>
  );
}
