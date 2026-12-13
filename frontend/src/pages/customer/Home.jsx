import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useFetch } from "../../hooks";
import FoodCard from "../../components/FoodCard";
import { ErrorBox, Loader } from "../../components/ui";

export default function Home() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch("/foods/");
  return (
    <div className="page">
      <section className="hero">
        <h1>Pick your plate.<br />We’ll have it ready.</h1>
        <p>Browse today’s menu, build your order, and follow it from the kitchen to your table.</p>
        <div className="row">
          <Link className="btn" to="/menu">See the menu</Link>
          {!user && <Link className="btn ghost" to="/register">Create an account</Link>}
        </div>
      </section>
      <h2>On the menu today</h2>
      {loading ? <Loader /> : <ErrorBox message={error} onRetry={reload} />}
      <div className="grid">{data?.slice(0, 4).map((f) => <FoodCard key={f.id} food={f} />)}</div>
    </div>
  );
}
