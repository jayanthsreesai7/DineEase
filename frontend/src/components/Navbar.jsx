import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  FiShoppingBag,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
  FiGrid,
  FiCoffee,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <span className="brand-mark">DE</span>
          <span className="brand-text">
            Dine<strong>Ease</strong>
          </span>
        </Link>

        <nav className={`nav-links ${mobileOpen ? 'open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/restaurants" onClick={closeMenu}>
            Restaurants
          </NavLink>
          <a href="/#offers" onClick={closeMenu}>
            Offers
          </a>
          <a href="/#about" onClick={closeMenu}>
            About
          </a>
          <a href="/#contact" onClick={closeMenu}>
            Contact
          </a>

          {user?.role === 'admin' && (
            <NavLink to="/admin" className="nav-pill-admin" onClick={closeMenu}>
              <FiGrid /> Admin
            </NavLink>
          )}
          {(user?.role === 'kitchen' || user?.role === 'admin') && (
            <NavLink
              to="/kitchen"
              className="nav-pill-kitchen"
              onClick={closeMenu}
            >
              <FiCoffee /> Kitchen
            </NavLink>
          )}

          <div className="nav-mobile-actions">
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="btn btn-ghost" onClick={closeMenu}>
                  <FiUser /> {user.name.split(' ')[0]}
                </Link>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleLogout}
                >
                  <FiLogOut /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" onClick={closeMenu}>
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary"
                  onClick={closeMenu}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="cart-btn" aria-label="Shopping Cart">
            <FiShoppingBag />
            <span>Cart</span>
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </Link>

          <div className="nav-desktop-auth">
            {isAuthenticated ? (
              <div className="user-menu">
                <Link to="/profile" className="btn btn-ghost btn-sm">
                  <FiUser /> {user.name.split(' ')[0]}
                </Link>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleLogout}
                  title="Logout"
                >
                  <FiLogOut />
                </button>
              </div>
            ) : (
              <div className="user-menu">
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Log In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <button
            type="button"
            className="mobile-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
