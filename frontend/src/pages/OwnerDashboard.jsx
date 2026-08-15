import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';
import { useSort, SortHeader } from '../components/SortableTable';
import { Alert, StatCard, BarChart, EmptyState } from '../components/ui';
import { StaticStars } from '../components/StarRating';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const { sort, toggle, sortRows } = useSort('name');

  useEffect(() => {
    api
      .get('/stores/my-store')
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) {
    return (
      <div className="page">
        <div className="card card-pad">
          <EmptyState emoji="🏪" title="No store linked to your account" text={error} />
        </div>
      </div>
    );
  }
  if (!data) return <div className="center-screen"><div className="spinner dark" /></div>;

  const { store, raters, distribution } = data;
  const rows = sortRows(raters);
  const avg = Number(store.average_rating) || 0;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{store.name}</h1>
        <p className="page-sub">{store.address}</p>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <StatCard
          label="Average rating" value={avg ? avg.toFixed(2) : '—'} icon="⭐"
          tint="var(--warning-soft)" color="#b45309"
          foot={avg ? `Out of 5.00` : 'No ratings yet'}
        />
        <StatCard label="Total ratings" value={store.total_ratings} icon="🧾" foot="Customers who rated you" />
        <StatCard
          label="5-star reviews" value={distribution.find((d) => d.star === 5)?.count || 0}
          icon="🏆" tint="var(--success-soft)" color="#047857" foot="Your happiest customers"
        />
        <StatCard
          label="Needs attention" value={distribution.filter((d) => d.star <= 2).reduce((a, d) => a + Number(d.count), 0)}
          icon="⚠️" tint="var(--danger-soft)" color="#b91c1c" foot="Ratings of 1 or 2 stars"
        />
      </div>

      <div className="grid grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Rating breakdown</div>
              <div className="card-sub">How your customers scored you</div>
            </div>
          </div>
          <div className="card-pad">
            <BarChart
              gold
              data={distribution.map((d) => ({ label: `${d.star} star${d.star > 1 ? 's' : ''}`, value: d.count }))}
            />
            <div className="chart-foot">
              <div>
                <span className="chart-foot-value">{avg ? avg.toFixed(2) : '—'}</span>
                <span className="chart-foot-label">average score</span>
              </div>
              <div>
                <span className="chart-foot-value">{raters.length}</span>
                <span className="chart-foot-label">customers rated</span>
              </div>
              <div>
                <span className="chart-foot-value">
                  {raters.length
                    ? `${Math.round(
                        (distribution.filter((d) => d.star >= 4).reduce((a, d) => a + Number(d.count), 0) /
                          raters.length) * 100
                      )}%`
                    : '—'}
                </span>
                <span className="chart-foot-label">rated 4 or 5</span>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Who rated your store</div>
              <div className="card-sub">{raters.length} customer{raters.length === 1 ? '' : 's'}</div>
            </div>
          </div>
          {rows.length === 0 ? (
            <EmptyState emoji="📭" title="No ratings yet" text="Ratings will show up here as customers submit them." />
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <SortHeader label="Customer" sortKey="name" sort={sort} onSort={toggle} />
                    <SortHeader label="Email" sortKey="email" sort={sort} onSort={toggle} />
                    <SortHeader label="Rating" sortKey="rating" sort={sort} onSort={toggle} />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="cell-strong">{r.name}</td>
                      <td className="cell-muted cell-clip">{r.email}</td>
                      <td>
                        <div className="row" style={{ gap: 8 }}>
                          <StaticStars value={r.rating} />
                          <strong>{r.rating}</strong>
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
    </div>
  );
}
