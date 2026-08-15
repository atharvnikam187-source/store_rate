import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** Home route for each role, used after login and for redirects. */
export const HOME_FOR = { ADMIN: '/admin', USER: '/stores', OWNER: '/owner' };

/**
 * Guards a route. `roles` is optional - when given, the user must
 * hold one of those roles or they get bounced to their own home page.
 */
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="center-screen">
        <div className="spinner dark" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={HOME_FOR[user.role]} replace />;

  return children;
}
