import { useEffect, useState, useCallback } from 'react';
import api, { errorMessage, fieldErrors } from '../api/client';
import { useSort, SortHeader } from '../components/SortableTable';
import { Alert, Field, Modal, RoleBadge, EmptyState, useToast } from '../components/ui';
import { StaticStars } from '../components/StarRating';
import { validate, RULES } from '../utils/validation';

const BLANK = { name: '', email: '', password: '', address: '', role: 'USER' };
const SCHEMA = { name: RULES.name, email: RULES.email, address: RULES.address, password: RULES.password };

export default function AdminUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);
  const [creating, setCreating] = useState(false);

  const { sort, toggle, sortRows } = useSort('name');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users', { params: filters });
      setUsers(data.users);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Debounced so typing in a filter does not fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const setFilter = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));
  const rows = sortRows(users);

  return (
    <div className="page">
      <div className="page-head row-between">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-sub">
            Showing {users.length} account{users.length === 1 ? '' : 's'}
            {Object.values(filters).some(Boolean) ? ' matching your filters.' : ' on the platform.'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreating(true)}>+ Add user</button>
      </div>

      <Alert type="error">{error}</Alert>

      <section className="card">
        <div className="filters">
          <input className="input" placeholder="Filter by name" value={filters.name} onChange={setFilter('name')} />
          <input className="input" placeholder="Filter by email" value={filters.email} onChange={setFilter('email')} />
          <input className="input" placeholder="Filter by address" value={filters.address} onChange={setFilter('address')} />
          <select className="select" value={filters.role} onChange={setFilter('role')}>
            <option value="">All roles</option>
            <option value="ADMIN">Admin</option>
            <option value="USER">Normal User</option>
            <option value="OWNER">Store Owner</option>
          </select>
        </div>

        {loading ? (
          <div style={{ padding: 40, display: 'grid', placeItems: 'center' }}><div className="spinner dark" /></div>
        ) : rows.length === 0 ? (
          <EmptyState title="No users match those filters" text="Try clearing one of the filters above." />
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <SortHeader label="Name" sortKey="name" sort={sort} onSort={toggle} />
                  <SortHeader label="Email" sortKey="email" sort={sort} onSort={toggle} />
                  <SortHeader label="Address" sortKey="address" sort={sort} onSort={toggle} />
                  <SortHeader label="Role" sortKey="role" sort={sort} onSort={toggle} />
                  <th style={{ textAlign: 'right' }}>Rating</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id}>
                    <td className="cell-strong">{u.name}</td>
                    <td className="cell-muted">{u.email}</td>
                    <td className="cell-muted cell-clip">{u.address || '—'}</td>
                    <td><RoleBadge role={u.role} /></td>
                    <td style={{ textAlign: 'right' }}>
                      {u.role === 'OWNER' && u.owner_rating ? (
                        <span className="rating-pill">★ {u.owner_rating}</span>
                      ) : (
                        <span className="cell-muted">—</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-soft btn-sm" onClick={() => setDetail(u)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {detail && <UserDetail user={detail} onClose={() => setDetail(null)} />}
      {creating && (
        <CreateUser
          onClose={() => setCreating(false)}
          onCreated={() => { setCreating(false); toast('User created successfully.'); load(); }}
        />
      )}
    </div>
  );
}

/* ---------------- Detail modal ---------------- */
function UserDetail({ user, onClose }) {
  const Row = ({ label, children }) => (
    <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <span className="cell-muted">{label}</span>
      <span>{children}</span>
    </div>
  );

  return (
    <Modal title="User details" onClose={onClose} footer={<button className="btn btn-ghost" onClick={onClose}>Close</button>}>
      <Row label="Name"><strong>{user.name}</strong></Row>
      <Row label="Email">{user.email}</Row>
      <Row label="Address">{user.address || '—'}</Row>
      <Row label="Role"><RoleBadge role={user.role} /></Row>
      {user.role === 'OWNER' && (
        <Row label="Store rating">
          {user.owner_rating ? (
            <span className="row" style={{ gap: 8 }}>
              <StaticStars value={user.owner_rating} />
              <strong>{user.owner_rating}</strong>
              <span className="cell-muted">({user.owner_rating_count} ratings)</span>
            </span>
          ) : (
            'No ratings yet'
          )}
        </Row>
      )}
    </Modal>
  );
}

/* ---------------- Create modal ---------------- */
function CreateUser({ onClose, onCreated }) {
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form, SCHEMA);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    setError('');
    try {
      await api.post('/users', form);
      onCreated();
    } catch (err) {
      setError(errorMessage(err));
      setErrors(fieldErrors(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Add a new user"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={busy}>
            {busy ? <span className="spinner" /> : 'Create user'}
          </button>
        </>
      }
    >
      <Alert type="error">{error}</Alert>
      <form onSubmit={submit} noValidate>
        <Field label="Name" error={errors.name} hint={`20-60 characters (${form.name.trim().length}/60).`}>
          <input className={`input${errors.name ? ' invalid' : ''}`} value={form.name} onChange={set('name')} maxLength={60} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input className={`input${errors.email ? ' invalid' : ''}`} type="email" value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Password" error={errors.password} hint="8-16 chars, 1 uppercase, 1 special character.">
          <input className={`input${errors.password ? ' invalid' : ''}`} type="password" value={form.password} onChange={set('password')} />
        </Field>
        <Field label="Address" error={errors.address} hint={`Max 400 characters (${form.address.length}/400).`}>
          <textarea className={`textarea${errors.address ? ' invalid' : ''}`} value={form.address} onChange={set('address')} maxLength={400} />
        </Field>
        <Field label="Role">
          <select className="select" value={form.role} onChange={set('role')}>
            <option value="USER">Normal User</option>
            <option value="OWNER">Store Owner</option>
            <option value="ADMIN">Administrator</option>
          </select>
        </Field>
      </form>
    </Modal>
  );
}
