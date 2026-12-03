import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function getHomePathForRole(role) {
  if (role === 'admin') return '/admin';
  if (role === 'owner') return '/owner';
  return '/stores';
}

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  return children;
}
