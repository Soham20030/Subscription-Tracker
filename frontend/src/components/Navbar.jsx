import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="nav-content">
        <Link to="/" className="logo">💳 SubscriptionTracker</Link>
        
        <div className="nav-links">
          {user ? (
            <>
              <Link to="/dashboard" className="btn btn-secondary">Dashboard</Link>
              <Link to="/analytics" className="btn btn-secondary">Analytics</Link>
              <span>Hello, {user.first_name}!</span>
              <button onClick={logout} className="btn btn-secondary">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">Login</Link>
              <Link to="/register" className="btn btn-primary">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
