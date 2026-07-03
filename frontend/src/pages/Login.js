import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Building2, LogIn, Mail, Lock, Info } from 'lucide-react';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'admin' ? '/admin' : '/resident');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <motion.div 
        className="auth-card glass animated"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="auth-logo">
           <Building2 size={64} color="var(--primary)" />
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Society Tracker</h1>
        <p className="subtitle" style={{ marginBottom: '2.5rem' }}>Welcome back! Please sign in.</p>
        
        {error && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="alert alert-error">{error}</motion.div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ textAlign: 'left' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={16} /> Email Address
            </label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Resident or Admin email" required />
          </div>
          
          <div className="form-group" style={{ textAlign: 'left' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Lock size={16} /> Password
            </label>
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Your secure password" required />
          </div>
          
          <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ marginTop: '1rem' }}>
            {loading ? <div className="animated infinite">⏳</div> : <><LogIn size={20} /> <span>Sign In</span></>}
          </button>
        </form>
        
        <p style={{ marginTop: '2rem', fontSize: '0.9375rem', color: 'var(--text-muted)' }}>
          New resident? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'none' }}>Join Society</Link>
        </p>
        
        <div className="glass" style={{ marginTop: '2rem', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left', border: '1px solid var(--primary-light)' }}>
          <Info size={20} color="var(--primary)" />
          <span>
            <strong>Admin Access:</strong><br />
            admin@society.com / admin123
          </span>
        </div>
      </motion.div>
    </div>
  );
}
