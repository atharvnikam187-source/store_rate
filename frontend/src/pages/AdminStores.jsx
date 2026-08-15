import { useEffect, useState, useCallback } from 'react';
import api, { errorMessage, fieldErrors } from '../api/client';
import { useSort, SortHeader } from '../components/SortableTable';
import { Alert, Field, Modal, EmptyState, useToast } from '../components/ui';
import { StaticStars } from '../components/StarRating';
import { validate, RULES } from '../utils/validation';

const BLANK = { name: '', email: '', address: '', ownerId: '' };
const SCHEMA = { name: RULES.name, email: RULES.email, address: RULES.address };

export default function AdminStores() {
  const toast = useToast();
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const { sort, toggle, sortRows } = useSort('name');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/stores', { params: filters });
      setStores(data.stores);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const setFilter = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));
  const rows = sortRows(stores.map((s) => ({ ...s, average_rating: Number(s.average_rating) || 0 })));

  return (
    <div className="page">
      <div className="page-head row-between">
        <div>
          <h1 className="page-title">Stores</h1>
          <p className="page-sub">
            Showing {stores.length} store{stores.length === 1 ? '' : 's'}
            {Object.values(filters).some(Boolean) ? ' matching your filters.' : ' registered.'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreating(true)}>+ Add store</button>
      </div>

      <Alert type="error">{error}</Alert>

      <section className="card">
        <div className="filters">
          <input className="input" placeholder="Filter by name" value={filters.name} onChange={setFilter('name')} />
          <input className="input" placeholder="Filter by email" value={filters.email} onChange={setFilter('email')} />
          <input className="input" placeholder="Filter by address" value={filters.address} onChange={setFilter('address')} />
        </div>

        {loading ? (
          <div style={{ padding: 40, display: 'grid', placeItems: 'center' }}><div className="spinner dark" /></div>
        ) : rows.length === 0 ? (
          <EmptyState emoji="🏪" title="No stores match those filters" />
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <SortHeader label="Name" sortKey="name" sort={sort} onSort={toggle} />
                  <SortHeader label="Email" sortKey="email" sort={sort} onSort={toggle} />
                  <SortHeader label="Address" sortKey="address" sort={sort} onSort={toggle} />
                  <th>Owner</th>
                  <SortHeader label="Rating" sortKey="average_rating" sort={sort} onSort={toggle} align="right" />
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id}>
                    <td className="cell-strong">{s.name}</td>
                    <td className="cell-muted">{s.email}</td>
                    <td className="cell-muted cell-clip">{s.address || '—'}</td>
                    <td className="cell-muted cell-clip">{s.owner_name || 'Unassigned'}</td>
                    <td style={{ textAlign: 'right' }}>
                      {s.average_rating ? (
                        <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
                          <StaticStars value={s.average_rating} />
                          <strong>{s.average_rating.toFixed(2)}</strong>
                          <span className="cell-muted">({s.total_ratings})</span>
                        </div>
                      ) : (
                        <span className="cell-muted">Not rated</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {creating && (
        <CreateStore
          onClose={() => setCreating(false)}
          onCreated={() => { setCreating(false); toast('Store added successfully.'); load(); }}
        />
      )}
    </div>
  );
}

function CreateStore({ onClose, onCreated }) {
  const [form, setForm] = useState(BLANK);
  const [owners, setOwners] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/users/owners').then((res) => setOwners(res.data.owners)).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form, SCHEMA);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    setError('');
    try {
      await api.post('/stores', form);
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
      title="Add a new store"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={busy}>
            {busy ? <span className="spinner" /> : 'Create store'}
          </button>
        </>
      }
    >
      <Alert type="error">{error}</Alert>
      <form onSubmit={submit} noValidate>
        <Field label="Store name" error={errors.name} hint={`20-60 characters (${form.name.trim().length}/60).`}>
          <input className={`input${errors.name ? ' invalid' : ''}`} value={form.name} onChange={set('name')} maxLength={60} />
        </Field>
        <Field label="Store email" error={errors.email}>
          <input className={`input${errors.email ? ' invalid' : ''}`} type="email" value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Address" error={errors.address} hint={`Max 400 characters (${form.address.length}/400).`}>
          <textarea className={`textarea${errors.address ? ' invalid' : ''}`} value={form.address} onChange={set('address')} maxLength={400} />
        </Field>
        <Field label="Store owner" hint="Optional — links the store to a Store Owner account.">
          <select className="select" value={form.ownerId} onChange={set('ownerId')}>
            <option value="">No owner assigned</option>
            {owners.map((o) => (
              <option key={o.id} value={o.id}>{o.name} — {o.email}</option>
            ))}
          </select>
        </Field>
      </form>
    </Modal>
  );
}
