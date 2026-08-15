import { createContext, useContext, useState, useCallback } from 'react';

/* ---------------- Alert ---------------- */
export function Alert({ type = 'info', children }) {
  if (!children) return null;
  return <div className={`alert alert-${type}`}>{children}</div>;
}

/* ---------------- Form field ---------------- */
export function Field({ label, error, hint, children }) {
  return (
    <div className="field">
      {label && <label className="label">{label}</label>}
      {children}
      {error ? <div className="error-text">{error}</div> : hint ? <div className="hint">{hint}</div> : null}
    </div>
  );
}

/* ---------------- Role badge ---------------- */
const ROLE_LABEL = { ADMIN: 'Admin', USER: 'Normal User', OWNER: 'Store Owner' };
const ROLE_CLASS = { ADMIN: 'badge-admin', USER: 'badge-user', OWNER: 'badge-owner' };

export function RoleBadge({ role }) {
  return <span className={`badge ${ROLE_CLASS[role] || 'badge-neutral'}`}>{ROLE_LABEL[role] || role}</span>;
}

/* ---------------- Stat tile ---------------- */
export function StatCard({ label, value, icon, tint = 'var(--primary-soft)', color = 'var(--primary-dark)', foot }) {
  return (
    <div className="stat">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" style={{ background: tint, color }}>{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      {foot && <div className="stat-foot">{foot}</div>}
    </div>
  );
}

/* ---------------- Horizontal bar chart (no chart library needed) ---------------- */
export function BarChart({ data, gold = false }) {
  const max = Math.max(1, ...data.map((d) => Number(d.value) || 0));
  return (
    <div className="chart">
      {data.map((d) => (
        <div className="chart-row" key={d.label}>
          <span className="chart-label">{d.label}</span>
          <div className="chart-track">
            <div
              className={`chart-fill${gold ? ' gold' : ''}`}
              style={{ width: `${((Number(d.value) || 0) / max) * 100}%` }}
            />
          </div>
          <span className="chart-value">{d.value}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Empty state ---------------- */
export function EmptyState({ emoji = '🔍', title, text }) {
  return (
    <div className="empty">
      <div className="empty-emoji">{emoji}</div>
      <div style={{ fontWeight: 600, color: 'var(--text)' }}>{title}</div>
      {text && <div style={{ fontSize: 13, marginTop: 4 }}>{text}</div>}
    </div>
  );
}

/* ---------------- Modal ---------------- */
export function Modal({ title, onClose, children, footer }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3 className="card-title">{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------------- Toasts ---------------- */
const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((message, kind = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>{t.message}</div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
