import { useEffect } from "react";
import { imgUrl } from "../api";

export const Loader = ({ text = "Loading…" }) => <div className="state" role="status">{text}</div>;

export const ErrorBox = ({ message, onRetry }) =>
  message ? (
    <div className="alert error" role="alert">
      <span>{message}</span>
      {onRetry && <button className="btn small" onClick={() => onRetry()}>Try again</button>}
    </div>
  ) : null;

export const Empty = ({ children }) => <div className="state empty">{children}</div>;

export const StatusBadge = ({ value, label }) => (
  <span className={`badge s-${value}`}>{label || value.replace("_", " ")}</span>
);

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="btn ghost small" onClick={onClose} aria-label="Close">Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const FoodImage = ({ food, className = "" }) =>
  food.image ? (
    <img className={`food-img ${className}`} src={imgUrl(food.image)} alt={food.name} loading="lazy" />
  ) : (
    <div className={`food-img placeholder ${className}`} aria-hidden="true">{food.name[0]}</div>
  );

export const Field = ({ label, children }) => (
  <label className="field"><span>{label}</span>{children}</label>
);
