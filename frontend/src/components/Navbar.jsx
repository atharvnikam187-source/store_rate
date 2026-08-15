import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LINKS = {
  ADMIN: [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/stores', label: 'Stores' },
    { to: '/admin/users', label: 'Users' },
  ],
  USER: [{ to: '/stores', label: 'Browse Stores' }],
  OWNER: [{ to: '/owner', label: 'My Store' }],
};

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

const ROLE_LABEL = { ADMIN: 'Administrator', USER: 'Normal User', OWNER: 'Store Owner' };

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <span className="brand">
          <span className="brand-mark">★</span> StoreRate
        </span>

        <nav className="nav-links">
          {(LINKS[user.role] || []).map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {l.label}
            </NavLink>
          ))}
          <NavLink
            to="/password"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Password
          </NavLink>
        </nav>

        <div className="nav-right">
          <div className="who">
            <strong>{user.name}</strong>
            <span>{ROLE_LABEL[user.role]}</span>
          </div>
          <div className="avatar">{initials(user.name)}</div>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
