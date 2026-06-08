import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { ShoppingBag, LogOut, User, Route } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, roleHome } = useAuth();
  const { getCartCount } = useCart();
  const { getActiveOrder } = useOrders();
  const location = useLocation();
  const navigate = useNavigate();

  const cartCount = getCartCount();
  const activeOrder = getActiveOrder();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar-header glass-panel">
      <div className="navbar-container container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <div className="logo-icon-wrapper">
            <Route className="logo-icon" />
          </div>
          <span className="logo-text">Bite<span className="text-primary">Route</span></span>
        </Link>

        {/* Navigation links */}
        <nav className="navbar-nav">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            Home
          </Link>
          <Link to="/menu" className={`nav-link ${location.pathname === '/menu' ? 'active' : ''}`}>
            Menu
          </Link>
          {user?.role === 'vendor' && (
            <Link to="/vendor" className={`nav-link ${location.pathname === '/vendor' ? 'active' : ''}`}>
              Vendor
            </Link>
          )}
          {user?.role === 'driver' && (
            <Link to="/driver" className={`nav-link ${location.pathname === '/driver' ? 'active' : ''}`}>
              Driver
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}>
              Admin
            </Link>
          )}
          {activeOrder && (
            <Link to="/track-order" className={`nav-link track-link ${location.pathname === '/track-order' ? 'active' : ''}`}>
              <span className="track-pulse"></span>
              Track Order
            </Link>
          )}
        </nav>

        {/* Right side actions */}
        <div className="navbar-actions">
          {/* Cart Icon */}
          <Link to="/cart" className="cart-btn" aria-label="View Cart">
            <ShoppingBag className="action-icon" />
            {cartCount > 0 && (
              <span className="cart-badge animate-pop">{cartCount}</span>
            )}
          </Link>

          {/* User profile / Auth button */}
          {user ? (
            <div className="user-profile-menu">
              <button className="user-avatar" title={user.username} onClick={() => navigate(roleHome())}>
                <User size={18} />
                <span className="username-display">{user.username}</span>
              </button>
              <button onClick={handleLogout} className="logout-btn" title="Sign Out">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn btn-primary btn-small auth-nav-btn">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
