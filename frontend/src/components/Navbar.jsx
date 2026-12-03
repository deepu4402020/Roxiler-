import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import PasswordModal from './PasswordModal.jsx';

const ROLE_LABELS = {
  admin: 'System Admin',
  user: 'Normal User',
  owner: 'Store Owner',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  if (!user) return null;

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand">
            <span className="brand-badge">★</span>
            <span>StoreRate</span>
          </div>

          <div className="nav-actions">
            <div className="user-pill">
              <span>{user.name}</span>
              <span className="role-badge">{ROLE_LABELS[user.role] || user.role}</span>
            </div>
            {(user.role === 'user' || user.role === 'owner') && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowPasswordModal(true)}
              >
                Update Password
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      {showPasswordModal && (
        <PasswordModal onClose={() => setShowPasswordModal(false)} />
      )}
    </>
  );
}
