import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Filter, 
  History, 
  RefreshCcw, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Search,
  LayoutDashboard,
  ClipboardList,
  X
} from 'lucide-react';

const CATEGORIES = ['Plumbing', 'Electrical', 'Structural', 'Cleaning', 'Security', 'Lift', 'Parking', 'Other'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];
const PRIORITIES = ['Low', 'Medium', 'High'];

const statusBadge = (s) => {
  const map = { Open: 'badge-open', 'In Progress': 'badge-inprogress', Resolved: 'badge-resolved' };
  return <span className={`badge ${map[s] || ''}`}>{s}</span>;
};

const priorityBadge = (p) => {
  const map = { Low: 'badge-low', Medium: 'badge-medium', High: 'badge-high' };
  return <span className={`badge ${map[p] || ''}`}>{p}</span>;
};

function Modal({ title, children, onClose }) {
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
          <h3 className="card-title">{title}</h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose} style={{ padding: '0.4rem', borderRadius: '50%' }}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </motion.div>
    </motion.div>
  );
}

function UpdateModal({ complaint, onClose, onSuccess }) {
  const [status, setStatus] = useState(complaint.status);
  const [priority, setPriority] = useState(complaint.priority);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    setError('');
    try {
      if (status !== complaint.status) await api.updateStatus(complaint.id, { status, note });
      if (priority !== complaint.priority) await api.updatePriority(complaint.id, { priority, note });
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isResolved = complaint.status === 'Resolved';

  return (
    <Modal title={`Update Complaint #${complaint.id}`} onClose={onClose}>
      {error && <div className="alert alert-error">{error}</div>}
      {isResolved && <div className="alert glass" style={{ color: 'var(--text-muted)' }}>This complaint is resolved and cannot be updated.</div>}
      <p style={{ fontWeight: 600, marginBottom: '.5rem' }}>{complaint.title}</p>
      <p style={{ fontSize: '.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{complaint.description}</p>
      
      <div className="form-group">
        <label>Status</label>
        <select value={status} onChange={e => setStatus(e.target.value)} disabled={isResolved}>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label>Priority</label>
        <select value={priority} onChange={e => setPriority(e.target.value)} disabled={isResolved}>
          {PRIORITIES.map(p => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label>Note (optional)</label>
        <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Add a note for the resident..." disabled={isResolved} />
      </div>
      
      <div className="modal-footer" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        {!isResolved && (
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            {loading ? <RefreshCcw className="animated infinite" size={18} /> : 'Save Changes'}
          </button>
        )}
      </div>
    </Modal>
  );
}

function HistoryModal({ complaint, onClose }) {
  const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || '';
  return (
    <Modal title={`Complaint #${complaint.id} – Full History`} onClose={onClose}>
      <p style={{ fontWeight: 600 }}>{complaint.title}</p>
      <p style={{ fontSize: '.875rem', color: 'var(--text-muted)', margin: '.5rem 0 1.5rem' }}>{complaint.description}</p>
      {complaint.photoPath && <img src={`${API_BASE}${complaint.photoPath}`} alt="complaint" className="complaint-photo" style={{ marginBottom: '1.5rem' }} />}
      <div style={{ fontSize: '.875rem', marginBottom: '1.5rem', background: 'var(--primary-light)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
        <strong>Resident:</strong> {complaint.resident?.name} ({complaint.resident?.flatNumber || 'N/A'})
      </div>
      <div className="history">
        {complaint.history?.map(h => (
          <div key={h.id} className="history-item">
            <div className="history-action">
              {h.action === 'created' && '📋 Complaint submitted'}
              {h.action === 'status_changed' && `🔄 Status: ${h.fromStatus} → ${h.toStatus}`}
              {h.action === 'priority_changed' && `🏷 Priority: ${h.fromPriority} → ${h.toPriority}`}
              {h.action === 'flagged_overdue' && '⚠ Flagged as overdue'}
              {h.action === 'updated' && '✏ Updated'}
            </div>
            {h.note && <div className="history-note">💬 {h.note}</div>}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '.25rem' }}>
              <span className="history-time">{new Date(h.createdAt).toLocaleString('en-IN')}</span>
              {h.actor && <span className="history-actor">by {h.actor.name}</span>}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('complaints');
  const [complaints, setComplaints] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [filters, setFilters] = useState({ category: '', status: '', priority: '', isOverdue: '' });
  const [selected, setSelected] = useState(null);
  const [historyTarget, setHistoryTarget] = useState(null);
  const [loading, setLoading] = useState(false);
  const [flagMsg, setFlagMsg] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
      const data = await api.getAllComplaints(params.toString());
      setComplaints(data.complaints);
      setTotal(data.total);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [filters, page]);

  const fetchDashboard = useCallback(async () => {
    try { const d = await api.getDashboard(); setDashboard(d); } catch (err) { console.error(err); }
  }, []);

  useEffect(() => { if (tab === 'complaints') fetchComplaints(); }, [fetchComplaints, tab]);
  useEffect(() => { if (tab === 'dashboard') fetchDashboard(); }, [fetchDashboard, tab]);

  const handleFlagOverdue = async () => {
    try {
      const r = await api.flagOverdue();
      setFlagMsg(r.message);
      fetchComplaints();
      setTimeout(() => setFlagMsg(''), 4000);
    } catch (err) { alert(err.message); }
  };

  const handleUpdateSuccess = () => { setSelected(null); fetchComplaints(); fetchDashboard(); };
  const setFilter = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(1); };

  return (
    <div className="animated">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Admin Panel</h1>
          <p>Real-time society maintenance overwatch</p>
        </div>
        <div className="nav-links glass" style={{ padding: '0.25rem', borderRadius: 'var(--radius-md)' }}>
          <button className={`nav-link ${tab === 'complaints' ? 'active' : ''}`} onClick={() => setTab('complaints')}>
            <ClipboardList size={18} />
            <span>Complaints</span>
          </button>
          <button className={`nav-link ${tab === 'dashboard' ? 'active' : ''}`} onClick={() => setTab('dashboard')}>
            <LayoutDashboard size={18} />
            <span>Analytics</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === 'complaints' && (
          <motion.div 
            key="complaints"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <div className="card glass" style={{ marginBottom: '1.5rem' }}>
              <div className="card-body" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                  <Filter size={18} />
                  <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Filters:</span>
                </div>
                <select value={filters.category} onChange={setFilter('category')} className="glass">
                  <option value="">All Categories</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
                <select value={filters.status} onChange={setFilter('status')} className="glass">
                  <option value="">All Statuses</option>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
                <select value={filters.priority} onChange={setFilter('priority')} className="glass">
                  <option value="">All Priorities</option>
                  {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
                <select value={filters.isOverdue} onChange={setFilter('isOverdue')} className="glass">
                  <option value="">Status: All</option>
                  <option value="true">Overdue Only</option>
                </select>
                <button className="btn btn-secondary btn-sm" onClick={() => { setFilters({ category:'', status:'', priority:'', isOverdue:'' }); setPage(1); }}>Clear</button>
                <button className="btn btn-danger btn-sm" onClick={handleFlagOverdue}>
                  <AlertTriangle size={16} />
                  <span>Flag Overdue</span>
                </button>
              </div>
            </div>

            {flagMsg && <div className="alert glass animated" style={{ background: 'var(--primary-light)', color: 'var(--primary)', borderColor: 'var(--primary)' }}>{flagMsg}</div>}
            
            {loading ? <div className="loading"><RefreshCcw className="animated infinite" size={32} /></div> :
              complaints.length === 0 ? (
                <div className="empty-state card glass"><Search size={48} className="text-muted" /><p>No complaints match your search criteria.</p></div>
              ) : (
                <>
                  <div className="complaint-list">
                    {complaints.map((c, idx) => (
                      <motion.div 
                        key={c.id} 
                        className={`complaint-item glass ${c.isOverdue ? 'overdue' : ''}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                      >
                        <div className="complaint-meta">
                          {statusBadge(c.status)}
                          {priorityBadge(c.priority)}
                          <span className="badge glass" style={{ color: 'var(--text-muted)' }}>{c.category}</span>
                          {c.isOverdue && <span className="badge badge-overdue"><AlertTriangle size={12} /> Overdue</span>}
                        </div>
                        <div className="complaint-title">#{c.id} – {c.title}</div>
                        <div className="complaint-desc">{c.description}</div>
                        <div className="complaint-footer" style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '1rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ fontSize: '.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                               <User size={14} /> {c.resident?.name} ({c.resident?.flatNumber || 'N/A'})
                            </span>
                            <span className="complaint-date" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Clock size={14} /> {new Date(c.createdAt).toLocaleDateString('en-IN')}
                            </span>
                          </div>
                          <div style={{ display: 'flex', gap: '.75rem' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => setHistoryTarget(c)}>
                              <History size={16} />
                              <span>History</span>
                            </button>
                            <button className="btn btn-primary btn-sm" onClick={() => setSelected(c)}>Update</button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  {total > 15 && (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem', marginTop: '2rem' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}><ChevronLeft size={18} /></button>
                      <span style={{ fontSize: '.9375rem', fontWeight: 600 }}>Page {page} of {Math.ceil(total/15)}</span>
                      <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p+1)} disabled={page * 15 >= total}><ChevronRight size={18} /></button>
                    </div>
                  )}
                </>
              )
            }
          </motion.div>
        )}

        {tab === 'dashboard' && dashboard && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div className="stats-grid">
              <motion.div className="stat-card glass" initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
                <div className="stat-label">Total Volume</div>
                <div className="stat-value">{dashboard.total}</div>
                <ClipboardList size={24} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', opacity: 0.1 }} />
              </motion.div>
              <motion.div className="stat-card glass" style={{ borderLeft: '4px solid var(--danger)' }} initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={{ delay: 0.1 }}>
                <div className="stat-label" style={{ color: 'var(--danger)' }}>Critical (Overdue)</div>
                <div className="stat-value" style={{ color: 'var(--danger)' }}>{dashboard.overdueCount}</div>
                <AlertTriangle size={24} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', opacity: 0.1 }} color="var(--danger)" />
              </motion.div>
              {dashboard.byStatus?.map((s, i) => (
                <motion.div 
                  key={s.status} 
                  className="stat-card glass" 
                  initial={{ scale: 0.9 }} 
                  animate={{ scale: 1 }} 
                  transition={{ delay: 0.2 + i * 0.05 }}
                  style={{ borderLeft: `4px solid ${s.status === 'Resolved' ? 'var(--success)' : s.status === 'Open' ? 'var(--warning)' : 'var(--primary)'}` }}
                >
                  <div className="stat-label">{s.status}</div>
                  <div className="stat-value">{s.count}</div>
                  {s.status === 'Resolved' ? <CheckCircle2 size={24} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', opacity: 0.1 }} /> : <Clock size={24} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', opacity: 0.1 }} />}
                </motion.div>
              ))}
            </div>

            <div className="card glass animated">
              <div className="card-header">
                <h2 className="card-title">Distribution by Category</h2>
              </div>
              <div className="card-body">
                <div style={{ display: 'grid', gap: '1.25rem' }}>
                  {dashboard.byCategory?.map((cat, i) => (
                    <div key={cat.category}>
                       <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9375rem', fontWeight: 500 }}>
                         <span>{cat.category}</span>
                         <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{cat.count}</span>
                       </div>
                       <div style={{ background: 'var(--border)', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
                         <motion.div 
                           initial={{ width: 0 }}
                           animate={{ width: `${(cat.count / Math.max(1, dashboard.total)) * 100}%` }}
                           transition={{ duration: 1, delay: i * 0.1 }}
                           style={{ height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--primary-dark))', borderRadius: '5px' }}
                         />
                       </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selected && <UpdateModal complaint={selected} onClose={() => setSelected(null)} onSuccess={handleUpdateSuccess} />}
        {historyTarget && <HistoryModal complaint={historyTarget} onClose={() => setHistoryTarget(null)} />}
      </AnimatePresence>
    </div>
  );
}
