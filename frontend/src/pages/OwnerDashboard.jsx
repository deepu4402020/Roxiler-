import { useCallback, useEffect, useState } from 'react';
import { apiRequest, toQueryString } from '../api/client.js';
import SortableTable from '../components/SortableTable.jsx';
import StarRating from '../components/StarRating.jsx';

export default function OwnerDashboard() {
  const [stores, setStores] = useState([]);
  const [raters, setRaters] = useState([]);
  const [sortBy, setSortBy] = useState('updated_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const qs = toQueryString({ sortBy, sortOrder });
      const data = await apiRequest(`/owner/dashboard${qs}`);
      setStores(data.stores);
      setRaters(data.raters);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sortBy, sortOrder]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const columns = [
    { key: 'name', label: 'User Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'store_name', label: 'Store', sortable: true },
    {
      key: 'rating',
      label: 'Submitted Rating',
      sortable: true,
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StarRating value={row.rating} readonly />
          <span>{row.rating} / 5</span>
        </div>
      ),
    },
    {
      key: 'updated_at',
      label: 'Last Updated',
      sortable: true,
      render: (row) => new Date(row.updated_at).toLocaleDateString(),
    },
  ];

  return (
    <main className="container">
      <div className="toolbar">
        <div>
          <h1 style={{ fontSize: '1.5rem' }}>Store Owner Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            View your store&apos;s average rating and customers who rated it.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">Loading dashboard...</div>
      ) : stores.length === 0 ? (
        <div className="card">
          No store is currently assigned to your account. Contact a System Administrator.
        </div>
      ) : (
        <>
          <div className="stats-grid">
            {stores.map((store) => (
              <div key={store.id} className="stat-card">
                <span className="stat-label">{store.name}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="stat-value">
                    {store.average_rating ? `${store.average_rating} / 5` : 'No ratings'}
                  </span>
                  <StarRating value={store.average_rating} readonly />
                </div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {store.total_ratings} total rating{store.total_ratings === 1 ? '' : 's'} • {store.address}
                </span>
              </div>
            ))}
          </div>

          <h2 style={{ fontSize: '1.15rem', marginBottom: 12 }}>Users Who Rated Your Store</h2>
          <SortableTable
            columns={columns}
            rows={raters}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={(col, order) => {
              setSortBy(col);
              setSortOrder(order);
            }}
            emptyMessage="No ratings have been submitted for your store yet."
          />
        </>
      )}
    </main>
  );
}
