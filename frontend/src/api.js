import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const ORIGIN = new URL(API_URL).origin;

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Token ${token}`;
  return config;
});

// A stale/invalid token: drop it so public pages keep working, and let the app log out.
api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  }
);

export const imgUrl = (path) => (!path ? null : path.startsWith("http") ? path : ORIGIN + path);

export function errMsg(err) {
  const d = err?.response?.data;
  if (!err?.response) return "Cannot reach the server. Check that the backend is running.";
  if (!d) return "Something went wrong.";
  if (typeof d === "string") return "Something went wrong on the server.";
  if (d.detail) return d.detail;
  return Object.entries(d)
    .map(([k, v]) => `${k === "non_field_errors" ? "" : k + ": "}${Array.isArray(v) ? v.join(" ") : v}`)
    .join("  ");
}

export const money = (n) => `৳${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
export const when = (d) => new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export default api;
