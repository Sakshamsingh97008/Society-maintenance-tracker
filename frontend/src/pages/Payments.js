import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, CheckCircle2, AlertCircle, Clock, CreditCard, RefreshCcw, Download } from 'lucide-react';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const data = await api.getMyPayments();
      setPayments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPayments(); }, []);

  const handlePay = async (id) => {
    setProcessing(id);
    try {
      await api.payDues({ paymentId: id });
      fetchPayments();
    } catch (err) {
      alert(err.message);
    } finally {
      setProcessing(null);
    }
  };

  const pendingCount = payments.filter(p => p.status === 'Pending').length;
  const totalDues = payments.filter(p => p.status === 'Pending').reduce((acc, current) => acc + parseFloat(current.amount), 0);

  return (
    <div className="animated">
      <div className="page-header">
        <h1>Maintenance Payments</h1>
        <p>Manage your monthly society dues and payment history</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card glass" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div className="stat-label">Total Dues</div>
          <div className="stat-value">₹{totalDues.toLocaleString()}</div>
        </div>
        <div className="stat-card glass" style={{ borderLeft: '4px solid var(--warning)' }}>
          <div className="stat-label">Pending Invoices</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{pendingCount}</div>
        </div>
        <div className="stat-card glass" style={{ borderLeft: '4px solid var(--success)' }}>
          <div className="stat-label">Total Paid</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            ₹{payments.filter(p => p.status === 'Paid').reduce((acc, cur) => acc + parseFloat(cur.amount), 0).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="card glass animated">
        <div className="card-header">
          <h2 className="card-title">Billing History</h2>
        </div>
        <div className="card-body">
          {loading ? <div className="loading" style={{ minHeight: '200px' }}><RefreshCcw className="animated infinite" /></div> :
            payments.length === 0 ? (
              <div className="empty-state">
                <Wallet size={48} className="text-muted" style={{ marginBottom: '1rem' }} />
                <p>No payment records found.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {payments.map((p, idx) => (
                  <motion.div 
                    key={p.id} 
                    className="glass"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    style={{ 
                      padding: '1.25rem', 
                      borderRadius: 'var(--radius-md)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      borderLeft: `4px solid ${p.status === 'Paid' ? 'var(--success)' : 'var(--warning)'}`
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{p.month} {p.year}</div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <CreditCard size={14} />
                        Invoice #{p.id}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '2rem' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>₹{parseFloat(p.amount).toLocaleString()}</div>
                        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 700, color: p.status === 'Paid' ? 'var(--success)' : 'var(--warning)' }}>
                          {p.status}
                        </div>
                      </div>

                      {p.status === 'Pending' ? (
                        <button className="btn btn-primary" onClick={() => handlePay(p.id)} disabled={processing === p.id}>
                          {processing === p.id ? <RefreshCcw size={18} className="animated infinite" /> : 'Pay Now'}
                        </button>
                      ) : (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                           <button className="btn btn-secondary btn-sm" title="Download Receipt">
                             <Download size={18} />
                           </button>
                           <CheckCircle2 color="var(--success)" size={24} />
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )
          }
        </div>
      </div>
    </div>
  );
}
