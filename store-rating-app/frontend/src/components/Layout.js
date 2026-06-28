import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = {
    admin: [
      { to: '/admin/dashboard', label: 'Dashboard' },
      { to: '/admin/users', label: 'Users' },
      { to: '/admin/stores', label: 'Stores' },
    ],
    user: [
      { to: '/stores', label: 'Browse Stores' },
      { to: '/stores/password', label: 'Change Password' },
    ],
    store_owner: [
      { to: '/owner/dashboard', label: 'My Store' },
      { to: '/owner/password', label: 'Change Password' },
    ],
  };

  const links = navLinks[user?.role] || [];

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-brand">
          <span className="brand-icon">⭐</span>
          <span className="brand-name">RateStore</span>
        </div>
        <div className="nav-links">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="nav-link">{l.label}</Link>
          ))}
        </div>
        <div className="nav-user">
          <span className="user-name">{user?.name?.split(' ')[0]}</span>
          <span className={`role-badge role-${user?.role}`}>{user?.role?.replace('_', ' ')}</span>
          <button className="btn-logout" onClick={handleLogout}>Log out</button>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
