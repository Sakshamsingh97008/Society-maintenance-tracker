import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, Trash2, Plus, Bell, Clock, User, X, Info } from 'lucide-react';

function NewNoticeModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ title: '', content: '', isImportant: false });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.createNotice(form);
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      className="modal-overlay" 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div 
        className="modal glass animated"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <div className="modal-header">
          <h3 className="card-title">Post New Notice</h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose} style={{ padding: '0.4rem', borderRadius: '50%' }}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group">
              <label>Topic</label>
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="What is this about?" required />
            </div>
            <div className="form-group">
              <label>Announcement Content</label>
              <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})} placeholder="Provide full details..." required rows={4} />
            </div>
            <div className="form-group glass" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              <input 
                type="checkbox" 
                id="important" 
                checked={form.isImportant} 
                onChange={e => setForm({...form, isImportant: e.target.checked})} 
                style={{ width: '24px', height: '24px', cursor: 'pointer' }} 
              />
              <label htmlFor="important" style={{ margin: 0, cursor: 'pointer' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>📢 Mark as Critical</div>
                <div style={{ fontSize: '0.75rem', fontWeight: 500 }}>Pins to top and notifies all residents via email.</div>
              </label>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Posting…' : 'Publish Notice'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

const NoticeCard = ({ notice, isAdmin, onDelete, index }) => (
  <motion.div 
    className={`notice-item glass animated ${notice.isImportant ? 'important' : ''}`}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05 }}
    style={{ position: 'relative' }}
  >
    {notice.isImportant && (
      <div style={{ position: 'absolute', top: '-10px', left: '20px', background: 'var(--warning)', color: 'white', padding: '2px 10px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase' }}>
        Priority
      </div>
    )}
    <div className="notice-title" style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.75rem' }}>
      {notice.title}
    </div>
    <div className="notice-content" style={{ color: 'var(--text-main)', opacity: 0.9 }}>
      {notice.content}
    </div>
    <div className="notice-footer" style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
      <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <User size={14} /> {notice.admin?.name}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Clock size={14} /> {new Date(notice.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
        </span>
      </div>
      {isAdmin && (
        <button className="btn btn-secondary btn-sm" onClick={() => onDelete(notice.id)} style={{ color: 'var(--danger)' }}>
          <Trash2 size={16} />
          <span>Remove</span>
        </button>
      )}
    </div>
  </motion.div>
);

export default function NoticeBoard() {
  const { user } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchNotices = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getNotices();
      setNotices(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchNotices(); }, [fetchNotices]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this announcement?')) return;
    try { await api.deleteNotice(id); fetchNotices(); } catch (err) { alert(err.message); }
  };

  const important = notices.filter(n => n.isImportant);
  const regular = notices.filter(n => !n.isImportant);

  return (
    <div className="animated">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Notice Board</h1>
          <p>Official community announcements and updates</p>
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={20} />
            <span>Post New Notice</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading" style={{ minHeight: '300px' }}>
          <Bell className="animated infinite" size={48} />
        </div>
      ) : notices.length === 0 ? (
        <div className="empty-state card glass">
          <Megaphone size={64} style={{ opacity: 0.1, marginBottom: '1.5rem' }} />
          <p style={{ fontSize: '1.125rem' }}>No active notices at the moment.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '2rem' }}>
          {important.length > 0 && (
            <div>
              <h2 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--warning)', marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Bell size={18} /> Important Announcements
              </h2>
              <div className="notice-list">
                {important.map((n, idx) => (
                  <NoticeCard key={n.id} notice={n} isAdmin={user?.role === 'admin'} onDelete={handleDelete} index={idx} />
                ))}
              </div>
            </div>
          )}

          {regular.length > 0 && (
            <div>
              <h2 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                General Board
              </h2>
              <div className="notice-list">
                {regular.map((n, idx) => (
                  <NoticeCard key={n.id} notice={n} isAdmin={user?.role === 'admin'} onDelete={handleDelete} index={idx + important.length} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {showModal && <NewNoticeModal onClose={() => setShowModal(false)} onSuccess={() => { setShowModal(false); fetchNotices(); }} />}
      </AnimatePresence>
    </div>
  );
}
