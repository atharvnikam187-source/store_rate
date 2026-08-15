import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage, fieldErrors } from '../api/client';
import { validate, RULES } from '../utils/validation';
import { Alert, Field } from '../components/ui';

const SCHEMA = {
  name: RULES.name,
  email: RULES.email,
  address: RULES.address,
  password: RULES.password,
};

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [k]: value }));
    // Clear a field's error as soon as it becomes valid again.
    if (errors[k] && !SCHEMA[k](value)) setErrors((x) => ({ ...x, [k]: '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form, SCHEMA);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    setError('');
    try {
      await register(form);
      navigate('/stores', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setErrors(fieldErrors(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <aside className="auth-side">
        <h1>Join in under<br />a minute.</h1>
        <p>
          Create a free account to rate the stores you visit and see what everyone
          else thinks before you go.
        </p>
        <div className="auth-points">
          <div className="auth-point"><span>✍️</span><span><b>Rate any store</b><small>One rating per store, editable whenever you change your mind.</small></span></div>
          <div className="auth-point"><span>🔎</span><span><b>Search fast</b><small>Find stores by name or address instantly.</small></span></div>
          <div className="auth-point"><span>🔒</span><span><b>Your data is safe</b><small>Passwords are hashed with bcrypt, never stored as text.</small></span></div>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <h2 className="auth-title">Create your account</h2>
          <p className="auth-sub">Signing up creates a Normal User account.</p>

          <Alert type="error">{error}</Alert>

          <form onSubmit={submit} noValidate>
            <Field
              label="Full name"
              error={errors.name}
              hint={`Between 20 and 60 characters (${form.name.trim().length}/60).`}
            >
              <input
                className={`input${errors.name ? ' invalid' : ''}`}
                value={form.name}
                onChange={set('name')}
                placeholder="e.g. Vikram Aditya Ramachandran"
                maxLength={60}
              />
            </Field>

            <Field label="Email address" error={errors.email}>
              <input
                className={`input${errors.email ? ' invalid' : ''}`}
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="you@example.com"
              />
            </Field>

            <Field
              label="Address"
              error={errors.address}
              hint={`Maximum 400 characters (${form.address.length}/400).`}
            >
              <textarea
                className={`textarea${errors.address ? ' invalid' : ''}`}
                value={form.address}
                onChange={set('address')}
                placeholder="Street, city, state and postcode"
                maxLength={400}
              />
            </Field>

            <Field
              label="Password"
              error={errors.password}
              hint="8-16 characters, at least one uppercase letter and one special character."
            >
              <input
                className={`input${errors.password ? ' invalid' : ''}`}
                type="password"
                value={form.password}
                onChange={set('password')}
                placeholder="••••••••"
              />
            </Field>

            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? <span className="spinner" /> : 'Create account'}
            </button>
          </form>

          <p style={{ marginTop: 18, fontSize: 14, color: 'var(--text-muted)' }}>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
