import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Building2, UserPlus, Mail, Lock, Home, Phone, ArrowLeft } from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', flatNumber: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/resident');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="auth-page">
      <motion.div 
        className="auth-card glass animated"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="auth-logo">
           <UserPlus size={56} color="var(--primary)" />
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Join the Society</h1>
        <p className="subtitle" style={{ marginBottom: '2rem' }}>Register to manage your maintenance & amenities.</p>
        
        {error && <div className="alert alert-error">{error}</div>}
        
        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><UserPlus size={16} /> Full Name</label>
            <input value={form.name} onChange={set('name')} placeholder="Resident Name" required />
          </div>
          
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Mail size={16} /> Email</label>
            <input type="email" value={form.email} onChange={set('email')} placeholder="resident@email.com" required />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Home size={16} /> Flat No.</label>
              <input value={form.flatNumber} onChange={set('flatNumber')} placeholder="A-404" />
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Phone size={16} /> Mobile</label>
              <input value={form.phone} onChange={set('phone')} placeholder="Phone Number" />
            </div>
          </div>
          
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Lock size={16} /> Create Password</label>
            <input type="password" value={form.password} onChange={set('password')} placeholder="Minimum 6 characters" required minLength={6} />
          </div>
          
          <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ marginTop: '0.5rem' }}>
            {loading ? 'Creating Account...' : 'Continue to Dashboard'}
          </button>
        </form>
        
        <p style={{ marginTop: '2rem', fontSize: '0.9375rem', color: 'var(--text-muted)' }}>
          Already a resident? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
}
