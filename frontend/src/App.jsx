import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "./components/AdminLayout";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Categories from "./pages/admin/Categories";
import Customers from "./pages/admin/Customers";
import Dashboard from "./pages/admin/Dashboard";
import Foods from "./pages/admin/Foods";
import Orders from "./pages/admin/Orders";
import Payments from "./pages/admin/Payments";
import SalesReport from "./pages/admin/SalesReport";
import Tables from "./pages/admin/Tables";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/Checkout";
import FoodDetails from "./pages/customer/FoodDetails";
import Home from "./pages/customer/Home";
import Login from "./pages/customer/Login";
import Menu from "./pages/customer/Menu";
import OrderDetails from "./pages/customer/OrderDetails";
import MyOrders from "./pages/customer/MyOrders";
import Profile from "./pages/customer/Profile";
import Register from "./pages/customer/Register";

const CUSTOMER = ["customer"];

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/menu/:id" element={<FoodDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/cart" element={<ProtectedRoute roles={CUSTOMER}><Cart /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute roles={CUSTOMER}><Checkout /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute roles={CUSTOMER}><MyOrders /></ProtectedRoute>} />
          <Route path="/orders/:id" element={<ProtectedRoute roles={CUSTOMER}><OrderDetails /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute roles={CUSTOMER}><Profile /></ProtectedRoute>} />

          <Route path="/admin" element={<ProtectedRoute roles={["admin", "staff"]}><AdminLayout /></ProtectedRoute>}>
            <Route index element={<ProtectedRoute roles={["admin"]}><Dashboard /></ProtectedRoute>} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:id" element={<OrderDetails admin />} />
            <Route path="payments" element={<Payments />} />
            <Route path="tables" element={<Tables />} />
            <Route path="foods" element={<ProtectedRoute roles={["admin"]}><Foods /></ProtectedRoute>} />
            <Route path="categories" element={<ProtectedRoute roles={["admin"]}><Categories /></ProtectedRoute>} />
            <Route path="customers" element={<ProtectedRoute roles={["admin"]}><Customers /></ProtectedRoute>} />
            <Route path="reports" element={<ProtectedRoute roles={["admin"]}><SalesReport /></ProtectedRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
