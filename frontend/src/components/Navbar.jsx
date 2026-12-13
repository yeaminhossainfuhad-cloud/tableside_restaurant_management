import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout, isStaffRole } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const out = async () => { await logout(); navigate("/"); };

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand">Tableside</Link>
        <nav aria-label="Main">
          <NavLink to="/menu">Menu</NavLink>
          {user?.role === "customer" && (
            <>
              <NavLink to="/orders">My orders</NavLink>
              <NavLink to="/cart">Cart{count > 0 && <b className="count">{count}</b>}</NavLink>
              <NavLink to="/profile">Profile</NavLink>
            </>
          )}
          {isStaffRole && <NavLink to={user.role === "admin" ? "/admin" : "/admin/orders"}>Manage restaurant</NavLink>}
        </nav>
        <div className="nav-auth">
          {user ? (
            <>
              <span className="who">{user.first_name || user.username}</span>
              <button className="btn ghost small" onClick={out}>Log out</button>
            </>
          ) : (
            <>
              <Link className="btn ghost small" to="/login">Log in</Link>
              <Link className="btn small" to="/register">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
