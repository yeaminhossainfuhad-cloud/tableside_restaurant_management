import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LINKS = [
  ["/admin", "Dashboard", ["admin"], true],
  ["/admin/orders", "Orders", ["admin", "staff"]],
  ["/admin/payments", "Payments", ["admin", "staff"]],
  ["/admin/foods", "Food items", ["admin"]],
  ["/admin/categories", "Categories", ["admin"]],
  ["/admin/tables", "Tables", ["admin", "staff"]],
  ["/admin/customers", "Customers", ["admin"]],
  ["/admin/reports", "Sales report", ["admin"]],
];

export default function AdminLayout() {
  const { user } = useAuth();
  return (
    <div className="admin">
      <aside className="side" aria-label="Admin">
        {LINKS.filter(([, , roles]) => roles.includes(user.role)).map(([to, label, , end]) => (
          <NavLink key={to} to={to} end={end}>{label}</NavLink>
        ))}
      </aside>
      <section className="admin-main"><Outlet /></section>
    </div>
  );
}
