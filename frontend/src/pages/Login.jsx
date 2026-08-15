import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HOME_FOR } from '../components/ProtectedRoute';
import { errorMessage } from '../api/client';
import { Alert, Field } from '../components/ui';

const DEMO = [
  { role: 'Administrator', email: 'admin@storerate.com' },
  { role: 'Normal User', email: 'vikram.user@storerate.com' },
  { role: 'Store Owner', email: 'rajesh.owner@storerate.com' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e, override) => {
    e?.preventDefault();
    setError('');
    setBusy(true);
    try {
      const creds = override || form;
      const user = await login(creds.email, creds.password);
      navigate(HOME_FOR[user.role], { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <aside className="auth-side">
        <h1>Every store.<br />Every honest rating.</h1>
        <p>
          One login, three experiences. Administrators manage the platform, customers
          rate the stores they visit, and owners see exactly what their customers think.
        </p>
        <div className="auth-points">
          <div className="auth-point">
            <span>🛡️</span>
            <span><b>Role-based access</b><small>Admin, Normal User and Store Owner, from a single sign-in.</small></span>
          </div>
          <div className="auth-point">
            <span>⭐</span>
            <span><b>1-5 star ratings</b><small>Submit once, change it any time you like.</small></span>
          </div>
          <div className="auth-point">
            <span>📊</span>
            <span><b>Live insights</b><small>Averages and rating spread update the moment someone rates.</small></span>
          </div>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <h2 className="auth-title">Welcome back</h2>
          <p className="auth-sub">Sign in to continue to StoreRate.</p>

          <Alert type="error">{error}</Alert>

          <form onSubmit={submit}>
            <Field label="Email address">
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="you@example.com"
                required
              />
            </Field>
            <Field label="Password">
              <input
                className="input"
                type="password"
                value={form.password}
                onChange={set('password')}
                placeholder="••••••••"
                required
              />
            </Field>
            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? <span className="spinner" /> : 'Sign in'}
            </button>
          </form>

          <p style={{ marginTop: 18, fontSize: 14, color: 'var(--text-muted)' }}>
            New here? <Link to="/signup">Create an account</Link>
          </p>

          <div className="demo-box">
            <h4>Demo accounts — password: Admin@123</h4>
            <div className="demo-btns">
              {DEMO.map((d) => (
                <button
                  key={d.email}
                  className="btn btn-ghost btn-sm"
                  onClick={(e) => submit(e, { email: d.email, password: 'Admin@123' })}
                  disabled={busy}
                >
                  Sign in as {d.role}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
