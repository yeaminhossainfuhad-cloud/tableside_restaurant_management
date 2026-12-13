import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const EMPTY = { items: [], subtotal: "0", total: "0" };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY);

  const refresh = useCallback(async () => {
    if (user?.role !== "customer") return setCart(EMPTY);
    try { setCart((await api.get("/cart/")).data); } catch { setCart(EMPTY); }
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  // Every mutation returns the cart as the server calculated it, so totals always come from the backend.
  const run = async (req) => { const r = await req; setCart(r.data); return r.data; };
  const add = (food, quantity = 1) => run(api.post("/cart/items/", { food, quantity }));
  const setQty = (id, quantity) => run(api.patch(`/cart/items/${id}/`, { quantity }));
  const remove = (id) => run(api.delete(`/cart/items/${id}/`));
  const clear = () => run(api.delete("/cart/"));

  const count = cart.items.reduce((n, i) => n + i.quantity, 0);

  return <CartContext.Provider value={{ cart, count, refresh, add, setQty, remove, clear }}>{children}</CartContext.Provider>;
}
