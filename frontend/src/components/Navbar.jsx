import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Coffee, Menu, X, ShoppingBag, ShieldCheck, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { theme, setTheme, themes } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/menu', label: 'Menu' },
    { to: '/about', label: 'About Us' },
    { to: '/gallery', label: 'Gallery' },
    { to: '/reservations', label: 'Reservations' },
    { to: '/contact', label: 'Contact' }
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-icon">
            <Coffee size={20} />
          </span>
          <span>SCOOBY DOOBY DOO</span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
            >
              <ShieldCheck size={16} /> Admin Dashboard
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <div className="theme-switcher" role="group" aria-label="Theme Switcher">
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`theme-btn ${theme === t.id ? 'active' : ''}`}
                onClick={() => setTheme(t.id)}
                title={`Switch to ${t.label} (${t.badge}) theme`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <Link to="/cart" className="cart-pill" onClick={() => setMobileOpen(false)}>
            <ShoppingBag size={17} />
            <span>Cart</span>
            <span className="cart-count">{itemCount}</span>
          </Link>

          {isAuthenticated ? (
            <div className="nav-links" style={{ gap: '0.5rem' }}>
              <Link to="/account" className="btn btn-outline btn-sm">
                <User size={15} /> {user.full_name.split(' ')[0]}
              </Link>
              <button type="button" className="btn btn-sm btn-primary" onClick={handleLogout}>
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <div className="nav-links" style={{ gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </NavLink>
        ))}

        {isAdmin && (
          <NavLink
            to="/admin"
            className="nav-link"
            onClick={() => setMobileOpen(false)}
          >
            Admin Dashboard
          </NavLink>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.35rem' }}>
          {themes.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`filter-pill ${theme === t.id ? 'active' : ''}`}
              onClick={() => setTheme(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.5rem' }}>
          {isAuthenticated ? (
            <>
              <Link
                to="/account"
                className="btn btn-outline btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                My Account
              </Link>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-outline btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
