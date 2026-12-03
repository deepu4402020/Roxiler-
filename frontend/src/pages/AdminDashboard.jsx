import { useCallback, useEffect, useState } from 'react';
import { Plus, Users, Store as StoreIcon, Star } from 'lucide-react';
import { apiRequest, toQueryString } from '../api/client.js';
import SortableTable from '../components/SortableTable.jsx';
import StarRating from '../components/StarRating.jsx';
import {
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validators.js';

export default function AdminDashboard() {
  const [tab, setTab] = useState('stores');
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });

  // Stores state
  const [stores, setStores] = useState([]);
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '' });
  const [storeSort, setStoreSort] = useState({ by: 'name', order: 'asc' });

  // Users state
  const [users, setUsers] = useState([]);
  const [owners, setOwners] = useState([]);
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [userSort, setUserSort] = useState({ by: 'name', order: 'asc' });

  // Modals
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddStore, setShowAddStore] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [error, setError] = useState('');

  const loadStatsAndOwners = useCallback(async () => {
    try {
      const [statsData, ownersData] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/admin/users?role=owner'),
      ]);
      setStats(statsData);
      setOwners(ownersData.users);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadStores = useCallback(async () => {
    try {
      const qs = toQueryString({
        ...storeFilters,
        sortBy: storeSort.by,
        sortOrder: storeSort.order,
      });
      const data = await apiRequest(`/admin/stores${qs}`);
      setStores(data.stores);
    } catch (err) {
      setError(err.message);
    }
  }, [storeFilters, storeSort]);

  const loadUsers = useCallback(async () => {
    try {
      const qs = toQueryString({
        ...userFilters,
        sortBy: userSort.by,
        sortOrder: userSort.order,
      });
      const data = await apiRequest(`/admin/users${qs}`);
      setUsers(data.users);
    } catch (err) {
      setError(err.message);
    }
  }, [userFilters, userSort]);

  useEffect(() => {
    loadStatsAndOwners();
  }, [loadStatsAndOwners]);

  useEffect(() => {
    loadStores();
  }, [loadStores]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleViewUser = async (userId) => {
    try {
      const data = await apiRequest(`/admin/users/${userId}`);
      setSelectedUser(data.user);
    } catch (err) {
      setError(err.message);
    }
  };

  const storeColumns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StarRating value={row.rating} readonly />
          <span>{row.rating ? `${row.rating} (${row.rating_count})` : 'No ratings'}</span>
        </div>
      ),
    },
  ];

  const userColumns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row) => <span className={`badge badge-${row.role}`}>{row.role}</span>,
    },
    {
      key: 'details',
      label: 'Details',
      sortable: false,
      render: (row) => (
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => handleViewUser(row.id)}
        >
          View
        </button>
      ),
    },
  ];

  return (
    <main className="container">
      <div className="toolbar">
        <div>
          <h1 style={{ fontSize: '1.5rem' }}>System Administrator Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Manage stores, users, and platform activity.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-outline" onClick={() => setShowAddStore(true)}>
            <Plus size={16} /> Add Store
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setShowAddUser(true)}>
            <Plus size={16} /> Add User
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label"><Users size={15} style={{ verticalAlign: 'middle' }} /> Total Users</span>
          <span className="stat-value">{stats.totalUsers}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label"><StoreIcon size={15} style={{ verticalAlign: 'middle' }} /> Total Stores</span>
          <span className="stat-value">{stats.totalStores}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label"><Star size={15} style={{ verticalAlign: 'middle' }} /> Total Submitted Ratings</span>
          <span className="stat-value">{stats.totalRatings}</span>
        </div>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'stores' ? 'active' : ''}`}
          onClick={() => setTab('stores')}
        >
          Stores ({stores.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'users' ? 'active' : ''}`}
          onClick={() => setTab('users')}
        >
          Users ({users.length})
        </button>
      </div>

      {tab === 'stores' ? (
        <>
          <div className="filter-bar">
            <input
              type="text"
              className="input"
              placeholder="Filter by store name..."
              value={storeFilters.name}
              onChange={(e) => setStoreFilters((p) => ({ ...p, name: e.target.value }))}
            />
            <input
              type="text"
              className="input"
              placeholder="Filter by email..."
              value={storeFilters.email}
              onChange={(e) => setStoreFilters((p) => ({ ...p, email: e.target.value }))}
            />
            <input
              type="text"
              className="input"
              placeholder="Filter by address..."
              value={storeFilters.address}
              onChange={(e) => setStoreFilters((p) => ({ ...p, address: e.target.value }))}
            />
          </div>

          <SortableTable
            columns={storeColumns}
            rows={stores}
            sortBy={storeSort.by}
            sortOrder={storeSort.order}
            onSort={(by, order) => setStoreSort({ by, order })}
            emptyMessage="No stores match the current filters."
          />
        </>
      ) : (
        <>
          <div className="filter-bar">
            <input
              type="text"
              className="input"
              placeholder="Filter by name..."
              value={userFilters.name}
              onChange={(e) => setUserFilters((p) => ({ ...p, name: e.target.value }))}
            />
            <input
              type="text"
              className="input"
              placeholder="Filter by email..."
              value={userFilters.email}
              onChange={(e) => setUserFilters((p) => ({ ...p, email: e.target.value }))}
            />
            <input
              type="text"
              className="input"
              placeholder="Filter by address..."
              value={userFilters.address}
              onChange={(e) => setUserFilters((p) => ({ ...p, address: e.target.value }))}
            />
            <select
              className="select"
              value={userFilters.role}
              onChange={(e) => setUserFilters((p) => ({ ...p, role: e.target.value }))}
            >
              <option value="">All Roles</option>
              <option value="user">Normal User</option>
              <option value="admin">System Admin</option>
              <option value="owner">Store Owner</option>
            </select>
          </div>

          <SortableTable
            columns={userColumns}
            rows={users}
            sortBy={userSort.by}
            sortOrder={userSort.order}
            onSort={(by, order) => setUserSort({ by, order })}
            emptyMessage="No users match the current filters."
          />
        </>
      )}

      {showAddUser && (
        <AddUserModal
          onClose={() => setShowAddUser(false)}
          onCreated={() => {
            setShowAddUser(false);
            loadUsers();
            loadStatsAndOwners();
          }}
        />
      )}

      {showAddStore && (
        <AddStoreModal
          owners={owners}
          onClose={() => setShowAddStore(false)}
          onCreated={() => {
            setShowAddStore(false);
            loadStores();
            loadStatsAndOwners();
          }}
        />
      )}

      {selectedUser && (
        <UserDetailsModal user={selectedUser} onClose={() => setSelectedUser(null)} />
      )}
    </main>
  );
}

function AddUserModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'user',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const nextErrors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      address: validateAddress(form.address),
    };
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/admin/users', { method: 'POST', body: form });
      onCreated();
    } catch (err) {
      setServerError(err.message);
      if (err.errors) setErrors(err.errors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New User</h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit} className="form-grid" noValidate>
          <div className="form-group">
            <label>Name (20–60 chars)</label>
            <input
              type="text"
              className="input"
              value={form.name}
              onChange={(e) => {
                setForm((p) => ({ ...p, name: e.target.value }));
                setErrors((p) => ({ ...p, name: '' }));
              }}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => {
                setForm((p) => ({ ...p, email: e.target.value }));
                setErrors((p) => ({ ...p, email: '' }));
              }}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="input"
              value={form.password}
              onChange={(e) => {
                setForm((p) => ({ ...p, password: e.target.value }));
                setErrors((p) => ({ ...p, password: '' }));
              }}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label>Address (max 400 chars)</label>
            <textarea
              rows={2}
              className="textarea"
              value={form.address}
              onChange={(e) => {
                setForm((p) => ({ ...p, address: e.target.value }));
                setErrors((p) => ({ ...p, address: '' }));
              }}
            />
            {errors.address && <span className="field-error">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label>Role</label>
            <select
              className="select"
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            >
              <option value="user">Normal User</option>
              <option value="admin">System Administrator</option>
              <option value="owner">Store Owner</option>
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddStoreModal({ owners, onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const nextErrors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      address: validateAddress(form.address),
    };
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/admin/stores', {
        method: 'POST',
        body: {
          name: form.name,
          email: form.email,
          address: form.address,
          ownerId: form.ownerId ? Number(form.ownerId) : null,
        },
      });
      onCreated();
    } catch (err) {
      setServerError(err.message);
      if (err.errors) setErrors(err.errors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Store</h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit} className="form-grid" noValidate>
          <div className="form-group">
            <label>Store Name (20–60 chars)</label>
            <input
              type="text"
              className="input"
              value={form.name}
              onChange={(e) => {
                setForm((p) => ({ ...p, name: e.target.value }));
                setErrors((p) => ({ ...p, name: '' }));
              }}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label>Store Email</label>
            <input
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => {
                setForm((p) => ({ ...p, email: e.target.value }));
                setErrors((p) => ({ ...p, email: '' }));
              }}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label>Address (max 400 chars)</label>
            <textarea
              rows={2}
              className="textarea"
              value={form.address}
              onChange={(e) => {
                setForm((p) => ({ ...p, address: e.target.value }));
                setErrors((p) => ({ ...p, address: '' }));
              }}
            />
            {errors.address && <span className="field-error">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label>Store Owner (optional)</label>
            <select
              className="select"
              value={form.ownerId}
              onChange={(e) => setForm((p) => ({ ...p, ownerId: e.target.value }))}
            >
              <option value="">Unassigned</option>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name} ({o.email})
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Store'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UserDetailsModal({ user, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>User Details</h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="form-grid" style={{ gap: 12 }}>
          <div>
            <span className="stat-label">Name</span>
            <p style={{ fontWeight: 600 }}>{user.name}</p>
          </div>
          <div>
            <span className="stat-label">Email</span>
            <p>{user.email}</p>
          </div>
          <div>
            <span className="stat-label">Address</span>
            <p>{user.address}</p>
          </div>
          <div>
            <span className="stat-label">Role</span>
            <p>
              <span className={`badge badge-${user.role}`}>{user.role}</span>
            </p>
          </div>

          {user.role === 'owner' && (
            <div>
              <span className="stat-label">Store Rating</span>
              {user.store_name ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <StarRating value={user.rating || 0} readonly />
                  <span>
                    {user.rating ? `${user.rating} / 5 (${user.rating_count} ratings)` : 'No ratings yet'}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    • {user.store_name}
                  </span>
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No store assigned yet</p>
              )}
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
