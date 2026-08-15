import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/ui';
import Navbar from './components/Navbar';
import ProtectedRoute, { HOME_FOR } from './components/ProtectedRoute';

import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminStores from './pages/AdminStores';
import UserStores from './pages/UserStores';
import OwnerDashboard from './pages/OwnerDashboard';
import UpdatePassword from './pages/UpdatePassword';

/** Sends "/" to the right home page for whoever is logged in. */
function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-screen"><div className="spinner dark" /></div>;
  return <Navigate to={user ? HOME_FOR[user.role] : '/login'} replace />;
}

function Shell({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      {children}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Administrator */}
            <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><Shell><AdminDashboard /></Shell></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute roles={['ADMIN']}><Shell><AdminUsers /></Shell></ProtectedRoute>} />
            <Route path="/admin/stores" element={<ProtectedRoute roles={['ADMIN']}><Shell><AdminStores /></Shell></ProtectedRoute>} />

            {/* Normal User */}
            <Route path="/stores" element={<ProtectedRoute roles={['USER']}><Shell><UserStores /></Shell></ProtectedRoute>} />

            {/* Store Owner */}
            <Route path="/owner" element={<ProtectedRoute roles={['OWNER']}><Shell><OwnerDashboard /></Shell></ProtectedRoute>} />

            {/* Any signed-in role */}
            <Route path="/password" element={<ProtectedRoute><Shell><UpdatePassword /></Shell></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
