import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, ClipboardList, Megaphone, LogOut, User, Building2, Wallet, Calendar } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { motion } from 'framer-motion';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-screen">
      <nav className="nav glass">
        <Link to="/" className="nav-brand">
          <Building2 size={28} />
          <span>Society Tracker</span>
        </Link>
        
        <div className="nav-links">
          {user?.role === 'resident' && (
            <>
              <Link className={`nav-link ${location.pathname === '/resident' ? 'active' : ''}`} to="/resident">
                <ClipboardList size={18} />
                <span>Complaints</span>
              </Link>
              <Link className={`nav-link ${location.pathname === '/payments' ? 'active' : ''}`} to="/payments">
                <Wallet size={18} />
                <span>Payments</span>
              </Link>
              <Link className={`nav-link ${location.pathname === '/amenities' ? 'active' : ''}`} to="/amenities">
                <Calendar size={18} />
                <span>Amenities</span>
              </Link>
            </>
          )}
          
          {user?.role === 'admin' && (
            <Link className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`} to="/admin">
              <LayoutDashboard size={18} />
              <span>Admin Panel</span>
            </Link>
          )}
          
          <Link className={`nav-link ${location.pathname === '/notices' ? 'active' : ''}`} to="/notices">
            <Megaphone size={18} />
            <span>Notices</span>
          </Link>

          <div style={{ width: '1px', height: '24px', background: 'var(--border)', margin: '0 0.5rem' }} />

          <ThemeToggle />

          <div className="nav-user" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={18} />
            <span style={{ fontWeight: 600 }}>{user?.name}</span>
          </div>
          
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <motion.main 
        className="main"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {children}
      </motion.main>
    </div>
  );
}
