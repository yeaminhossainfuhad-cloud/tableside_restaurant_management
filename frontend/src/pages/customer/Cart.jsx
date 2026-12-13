import { useState } from "react";
import { Link } from "react-router-dom";
import { errMsg, money } from "../../api";
import { Empty, ErrorBox, FoodImage } from "../../components/ui";
import { useCart } from "../../context/CartContext";

export default function Cart() {
  const { cart, setQty, remove, clear } = useCart();
  const [error, setError] = useState("");
  const act = async (fn) => { setError(""); try { await fn(); } catch (e) { setError(errMsg(e)); } };

  return (
    <div className="page">
      <h1>Your cart</h1>
      <ErrorBox message={error} />
      {cart.items.length === 0 ? (
        <Empty>Your cart is empty. <Link to="/menu">Find something to eat</Link></Empty>
      ) : (
        <div className="split">
          <div className="card list">
            {cart.items.map((i) => (
              <div className="line" key={i.id}>
                <FoodImage food={i.food} className="thumb" />
                <div className="grow">
                  <strong>{i.food.name}</strong>
                  <p className="muted">{money(i.food.price)} each{!i.food.is_available && " · no longer available"}</p>
                </div>
                <div className="qty">
                  <button disabled={i.quantity <= 1} onClick={() => act(() => setQty(i.id, i.quantity - 1))} aria-label={`Decrease ${i.food.name}`}>−</button>
                  <span>{i.quantity}</span>
                  <button disabled={i.quantity >= 50} onClick={() => act(() => setQty(i.id, i.quantity + 1))} aria-label={`Increase ${i.food.name}`}>+</button>
                </div>
                <strong className="line-total">{money(i.subtotal)}</strong>
                <button className="btn ghost small" onClick={() => act(() => remove(i.id))}>Remove</button>
              </div>
            ))}
          </div>
          <aside className="card summary">
            <h2>Summary</h2>
            <div className="row between"><span>Subtotal</span><span>{money(cart.subtotal)}</span></div>
            <div className="row between total"><span>Total</span><span>{money(cart.total)}</span></div>
            <Link className="btn block" to="/checkout">Go to checkout</Link>
            <button className="btn ghost block" onClick={() => act(clear)}>Empty cart</button>
          </aside>
        </div>
      )}
    </div>
  );
}
