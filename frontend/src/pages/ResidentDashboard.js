import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  ClipboardList, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  History, 
  ChevronDown, 
  ChevronUp, 
  X, 
  Image as ImageIcon 
} from 'lucide-react';

const CATEGORIES = ['Plumbing', 'Electrical', 'Structural', 'Cleaning', 'Security', 'Lift', 'Parking', 'Other'];

const statusBadge = (s) => {
  const map = { Open: 'badge-open', 'In Progress': 'badge-inprogress', Resolved: 'badge-resolved' };
  return <span className={`badge ${map[s] || ''}`}>{s}</span>;
};

const priorityBadge = (p) => {
  const map = { Low: 'badge-low', Medium: 'badge-medium', High: 'badge-high' };
  return <span className={`badge ${map[p] || ''}`}>{p}</span>;
};

function NewComplaintModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ title: '', description: '', category: '' });
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) return setError('Please select a category');
    setLoading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      if (photo) fd.append('photo', photo);
      await api.createComplaint(fd);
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
          <h3 className="card-title">Raise New Complaint</h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose} style={{ padding: '0.4rem', borderRadius: '50%' }}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group">
              <label>Title</label>
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="What's the issue?" required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} required>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Describe the issue in detail..." required />
            </div>
            <div className="form-group">
              <label>Photo (optional)</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={e => setPhoto(e.target.files[0])}
                  style={{ opacity: 0, position: 'absolute', inset: 0, cursor: 'pointer' }}
                />
                <div className="btn btn-secondary btn-full" style={{ borderStyle: 'dashed' }}>
                  <ImageIcon size={18} />
                  <span>{photo ? photo.name : 'Upload issue photo'}</span>
                </div>
              </div>
              <p className="form-hint">Max 5MB. JPG, PNG, GIF, WebP</p>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting…' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

function ComplaintCard({ complaint, index }) {
  const [expanded, setExpanded] = useState(false);
  const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || '';

  return (
    <motion.div 
      className={`complaint-item glass ${complaint.isOverdue ? 'overdue' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className="complaint-meta">
        {statusBadge(complaint.status)}
        {priorityBadge(complaint.priority)}
        <span className="badge glass" style={{ color: 'var(--text-muted)' }}>{complaint.category}</span>
        {complaint.isOverdue && <span className="badge badge-overdue"><AlertTriangle size={12} /> Overdue</span>}
      </div>
      <div className="complaint-title">#{complaint.id} – {complaint.title}</div>
      <div className="complaint-desc">{complaint.description}</div>
      {complaint.photoPath && <img src={`${API_BASE}${complaint.photoPath}`} alt="complaint" className="complaint-photo" style={{ borderRadius: 'var(--radius-md)', marginTop: '1rem' }} />}
      
      <div className="complaint-footer" style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '1rem' }}>
        <span className="complaint-date" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Clock size={14} />
          {new Date(complaint.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
        </span>
        {complaint.history?.length > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={() => setExpanded(!expanded)}>
            <History size={16} />
            <span>{expanded ? 'Hide History' : `History (${complaint.history.length})`}</span>
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        )}
      </div>

      <AnimatePresence>
        {expanded && complaint.history?.length > 0 && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}
          >
            <p style={{ fontSize: '.875rem', fontWeight: '700', marginBottom: '.75rem', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Timeline</p>
            <div className="history">
              {complaint.history.map(h => (
                <div key={h.id} className="history-item">
                  <div className="history-action">
                    {h.action === 'created' && '📋 Complaint submitted'}
                    {h.action === 'status_changed' && `🔄 Status: ${h.fromStatus} → ${h.toStatus}`}
                    {h.action === 'priority_changed' && `🏷 Priority: ${h.fromPriority} → ${h.toPriority}`}
                    {h.action === 'flagged_overdue' && '⚠ Flagged as overdue'}
                  </div>
                  {h.note && <div className="history-note">💬 {h.note}</div>}
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '.25rem' }}>
                    <span className="history-time">{new Date(h.createdAt).toLocaleString('en-IN')}</span>
                    {h.actor && <span className="history-actor">by {h.actor.name}</span>}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function ResidentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getMyComplaints();
      setComplaints(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchComplaints(); }, [fetchComplaints]);

  const handleSuccess = () => { setShowModal(false); fetchComplaints(); };

  const open = complaints.filter(c => c.status === 'Open').length;
  const inProgress = complaints.filter(c => c.status === 'In Progress').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;

  return (
    <div className="animated">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>My Complaints</h1>
          <p>Raise and track your maintenance requests</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={20} />
          <span>New Complaint</span>
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card glass" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div className="stat-label">Total Requests</div>
          <div className="stat-value">{complaints.length}</div>
        </div>
        <div className="stat-card glass" style={{ borderLeft: '4px solid var(--warning)' }}>
          <div className="stat-label">Pending</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{open}</div>
        </div>
        <div className="stat-card glass" style={{ borderLeft: '4px solid var(--primary-dark)' }}>
          <div className="stat-label">In Progress</div>
          <div className="stat-value">{inProgress}</div>
        </div>
        <div className="stat-card glass" style={{ borderLeft: '4px solid var(--success)' }}>
          <div className="stat-label">Resolved</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{resolved}</div>
          <CheckCircle2 size={24} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', opacity: 0.1 }} />
        </div>
      </div>

      <AnimatePresence>
        {loading ? (
          <div className="loading" style={{ minHeight: '300px' }}>
            <ClipboardList className="animated infinite" size={48} />
          </div>
        ) : complaints.length === 0 ? (
          <motion.div 
            className="empty-state card glass animated"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="icon"><ClipboardList size={64} style={{ opacity: 0.2 }} /></div>
            <p style={{ fontSize: '1.125rem', marginBottom: '1.5rem' }}>No complaints yet. Everything seems to be working fine!</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={20} />
              <span>Raise Your First Complaint</span>
            </button>
          </motion.div>
        ) : (
          <div className="complaint-list">
            {complaints.map((c, idx) => (
              <ComplaintCard key={c.id} complaint={c} index={idx} />
            ))}
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && <NewComplaintModal onClose={() => setShowModal(false)} onSuccess={handleSuccess} />}
      </AnimatePresence>
    </div>
  );
}
