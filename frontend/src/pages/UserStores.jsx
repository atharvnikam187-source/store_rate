import { useEffect, useState, useCallback } from 'react';
import api, { errorMessage } from '../api/client';
import { useSort, SortHeader } from '../components/SortableTable';
import { Alert, EmptyState, useToast } from '../components/ui';
import StarRating, { StaticStars } from '../components/StarRating';

export default function UserStores() {
  const toast = useToast();
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState({ name: '', address: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(null);

  const { sort, toggle, sortRows } = useSort('name');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/stores', { params: search });
      setStores(data.stores);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  /** Submit or modify - both go through the same PUT endpoint. */
  const rate = async (store, value) => {
    setSaving(store.id);
    try {
      const { data } = await api.put(`/ratings/${store.id}`, { rating: value });
      setStores((list) =>
        list.map((s) =>
          s.id === store.id
            ? { ...s, my_rating: value, average_rating: data.average_rating, total_ratings: data.total_ratings }
            : s
        )
      );
      toast(store.my_rating ? 'Rating updated.' : 'Rating submitted. Thank you!');
    } catch (err) {
      toast(errorMessage(err), 'err');
    } finally {
      setSaving(null);
    }
  };

  const rows = sortRows(stores.map((s) => ({ ...s, average_rating: Number(s.average_rating) || 0 })));
  const ratedCount = stores.filter((s) => s.my_rating).length;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">Browse stores</h1>
        <p className="page-sub">
          {stores.length} store{stores.length === 1 ? '' : 's'} available · you have rated {ratedCount} of them.
        </p>
      </div>

      <Alert type="error">{error}</Alert>

      <section className="card">
        <div className="filters" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <input
            className="input" placeholder="🔍  Search by store name"
            value={search.name} onChange={(e) => setSearch({ ...search, name: e.target.value })}
          />
          <input
            className="input" placeholder="📍  Search by address"
            value={search.address} onChange={(e) => setSearch({ ...search, address: e.target.value })}
          />
        </div>

        {loading ? (
          <div style={{ padding: 40, display: 'grid', placeItems: 'center' }}><div className="spinner dark" /></div>
        ) : rows.length === 0 ? (
          <EmptyState emoji="🏪" title="No stores found" text="Try a different name or address." />
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <SortHeader label="Store" sortKey="name" sort={sort} onSort={toggle} />
                  <SortHeader label="Address" sortKey="address" sort={sort} onSort={toggle} />
                  <SortHeader label="Overall rating" sortKey="average_rating" sort={sort} onSort={toggle} />
                  <th>Your rating</th>
                  <th>Rate this store</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id}>
                    <td className="cell-strong">{s.name}</td>
                    <td className="cell-muted cell-clip">{s.address || '—'}</td>
                    <td>
                      {s.average_rating ? (
                        <div className="row" style={{ gap: 8 }}>
                          <StaticStars value={s.average_rating} />
                          <strong>{s.average_rating.toFixed(2)}</strong>
                          <span className="cell-muted">({s.total_ratings})</span>
                        </div>
                      ) : (
                        <span className="cell-muted">Not rated yet</span>
                      )}
                    </td>
                    <td>
                      {s.my_rating ? (
                        <span className="rating-pill">★ {s.my_rating}</span>
                      ) : (
                        <span className="rating-pill none">Not rated</span>
                      )}
                    </td>
                    <td>
                      <div className="row" style={{ gap: 10 }}>
                        <StarRating
                          value={s.my_rating || 0}
                          onChange={(v) => rate(s, v)}
                          readOnly={saving === s.id}
                        />
                        {saving === s.id && <span className="spinner dark" />}
                        {s.my_rating && saving !== s.id && (
                          <span className="cell-muted" style={{ fontSize: 12 }}>click to change</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
