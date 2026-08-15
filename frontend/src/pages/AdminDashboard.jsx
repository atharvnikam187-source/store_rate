import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';
import { Alert, StatCard, BarChart, EmptyState } from '../components/ui';
import { StaticStars } from '../components/StarRating';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/admin')
      .then((res) => setStats(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <div className="page"><Alert type="error">{error}</Alert></div>;
  if (!stats) return <div className="center-screen"><div className="spinner dark" /></div>;

  const byRole = Object.fromEntries(stats.usersByRole.map((r) => [r.role, r.count]));

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">Platform overview</h1>
        <p className="page-sub">Everything happening across StoreRate, at a glance.</p>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <StatCard
          label="Total users" value={stats.totalUsers} icon="👥"
          foot={`${byRole.USER || 0} normal · ${byRole.OWNER || 0} owners · ${byRole.ADMIN || 0} admin`}
        />
        <StatCard
          label="Total stores" value={stats.totalStores} icon="🏪"
          tint="var(--success-soft)" color="#047857"
          foot="Registered on the platform"
        />
        <StatCard
          label="Total ratings" value={stats.totalRatings} icon="⭐"
          tint="var(--warning-soft)" color="#b45309"
          foot="Submitted by customers"
        />
        <StatCard
          label="Platform average" value={stats.platformAverage || '—'} icon="📈"
          tint="#f3e8ff" color="#7e22ce"
          foot="Mean of every rating"
        />
      </div>

      <div className="grid grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Rating distribution</div>
              <div className="card-sub">How customers are scoring stores overall</div>
            </div>
          </div>
          <div className="card-pad">
            <BarChart
              gold
              data={stats.distribution.map((d) => ({
                label: `${d.star} star${d.star > 1 ? 's' : ''}`,
                value: d.count,
              }))}
            />
            <div className="chart-foot">
              <div>
                <span className="chart-foot-value">{stats.platformAverage || '—'}</span>
                <span className="chart-foot-label">average score</span>
              </div>
              <div>
                <span className="chart-foot-value">{stats.totalRatings}</span>
                <span className="chart-foot-label">ratings collected</span>
              </div>
              <div>
                <span className="chart-foot-value">{stats.topStores.length}</span>
                <span className="chart-foot-label">stores rated</span>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Top rated stores</div>
              <div className="card-sub">Highest average rating first</div>
            </div>
          </div>
          {stats.topStores.length === 0 ? (
            <EmptyState emoji="🏪" title="No ratings yet" text="Top stores appear once customers start rating." />
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr><th>Store</th><th>Rating</th><th style={{ textAlign: 'right' }}>Reviews</th></tr>
                </thead>
                <tbody>
                  {stats.topStores.map((s) => (
                    <tr key={s.id}>
                      <td className="cell-strong cell-clip">{s.name}</td>
                      <td>
                        <div className="row" style={{ gap: 8 }}>
                          <StaticStars value={s.average_rating} />
                          <strong>{s.average_rating}</strong>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }} className="cell-muted">{s.total_ratings}</td>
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
