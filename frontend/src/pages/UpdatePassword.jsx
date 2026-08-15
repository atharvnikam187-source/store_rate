import { useState } from 'react';
import api, { errorMessage, fieldErrors } from '../api/client';
import { Alert, Field, useToast } from '../components/ui';
import { RULES } from '../utils/validation';
import { useAuth } from '../context/AuthContext';

export default function UpdatePassword() {
  const toast = useToast();
  const { user } = useAuth();

  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.currentPassword) found.currentPassword = 'Enter your current password.';
    const pwError = RULES.password(form.newPassword);
    if (pwError) found.newPassword = pwError;
    if (form.newPassword !== form.confirm) found.confirm = 'The two passwords do not match.';

    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    setError('');
    setOk('');
    try {
      await api.patch('/auth/password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
      setOk('Your password has been updated.');
      toast('Password updated successfully.');
    } catch (err) {
      setError(errorMessage(err));
      setErrors(fieldErrors(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page" style={{ maxWidth: 620 }}>
      <div className="page-head">
        <h1 className="page-title">Update password</h1>
        <p className="page-sub">Signed in as {user?.email}</p>
      </div>

      <section className="card card-pad">
        <Alert type="error">{error}</Alert>
        <Alert type="success">{ok}</Alert>

        <form onSubmit={submit} noValidate>
          <Field label="Current password" error={errors.currentPassword}>
            <input
              className={`input${errors.currentPassword ? ' invalid' : ''}`}
              type="password" value={form.currentPassword} onChange={set('currentPassword')}
            />
          </Field>
          <Field
            label="New password" error={errors.newPassword}
            hint="8-16 characters, at least one uppercase letter and one special character."
          >
            <input
              className={`input${errors.newPassword ? ' invalid' : ''}`}
              type="password" value={form.newPassword} onChange={set('newPassword')}
            />
          </Field>
          <Field label="Confirm new password" error={errors.confirm}>
            <input
              className={`input${errors.confirm ? ' invalid' : ''}`}
              type="password" value={form.confirm} onChange={set('confirm')}
            />
          </Field>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? <span className="spinner" /> : 'Update password'}
          </button>
        </form>
      </section>
    </div>
  );
}
