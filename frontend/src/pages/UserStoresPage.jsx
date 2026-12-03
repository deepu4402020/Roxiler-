import { useCallback, useEffect, useState } from 'react';
import { apiRequest, toQueryString } from '../api/client.js';
import SortableTable from '../components/SortableTable.jsx';
import StarRating from '../components/StarRating.jsx';

export default function UserStoresPage() {
  const [stores, setStores] = useState([]);
  const [nameFilter, setNameFilter] = useState('');
  const [addressFilter, setAddressFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const qs = toQueryString({
        name: nameFilter,
        address: addressFilter,
        sortBy,
        sortOrder,
      });
      const data = await apiRequest(`/stores${qs}`);
      setStores(data.stores);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [nameFilter, addressFilter, sortBy, sortOrder]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleRate = async (storeId, rating) => {
    setFeedback('');
    setError('');
    try {
      const data = await apiRequest(`/stores/${storeId}/rating`, {
        method: 'POST',
        body: { rating },
      });
      setStores((prev) =>
        prev.map((s) =>
          s.id === storeId
            ? {
                ...s,
                user_rating: data.user_rating,
                overall_rating: data.overall_rating,
                rating_count: data.rating_count,
              }
            : s
        )
      );
      setFeedback('Your rating has been saved.');
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'overall_rating',
      label: 'Overall Rating',
      sortable: true,
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StarRating value={row.overall_rating} readonly />
          <span>
            {row.overall_rating ? `${row.overall_rating} (${row.rating_count})` : 'No ratings'}
          </span>
        </div>
      ),
    },
    {
      key: 'user_rating',
      label: 'Your Submitted Rating',
      sortable: true,
      render: (row) =>
        row.user_rating ? (
          <span style={{ fontWeight: 600 }}>{row.user_rating} / 5</span>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>Not rated yet</span>
        ),
    },
    {
      key: 'action',
      label: 'Submit / Modify Rating',
      sortable: false,
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <StarRating
            value={row.user_rating || 0}
            onChange={(star) => handleRate(row.id, star)}
          />
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {row.user_rating ? 'Click star to modify' : 'Click star to rate'}
          </span>
        </div>
      ),
    },
  ];

  return (
    <main className="container">
      <div className="toolbar">
        <div>
          <h1 style={{ fontSize: '1.5rem' }}>Registered Stores</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Search stores by name or address and submit or update your rating (1–5).
          </p>
        </div>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="filter-bar">
        <input
          type="text"
          className="input"
          placeholder="Search by store name..."
          value={nameFilter}
          onChange={(e) => setNameFilter(e.target.value)}
        />
        <input
          type="text"
          className="input"
          placeholder="Search by address..."
          value={addressFilter}
          onChange={(e) => setAddressFilter(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="card">Loading stores...</div>
      ) : (
        <SortableTable
          columns={columns}
          rows={stores}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={(col, order) => {
            setSortBy(col);
            setSortOrder(order);
          }}
          emptyMessage="No stores match your search."
        />
      )}
    </main>
  );
}
