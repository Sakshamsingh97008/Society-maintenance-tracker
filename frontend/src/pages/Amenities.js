import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Users, Info, Plus, CheckCircle2, XCircle, Clock, RefreshCcw, Building2 } from 'lucide-react';

export default function Amenities() {
  const [amenities, setAmenities] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(null);
  const [form, setForm] = useState({ date: '', startTime: '', endTime: '12:00' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [a, b] = await Promise.all([api.getAmenities(), api.getMyBookings()]);
      setAmenities(a);
      setBookings(b);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.bookAmenity({
        amenityId: showBooking.id,
        ...form
      });
      setShowBooking(null);
      fetchData();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animated">
      <div className="page-header">
        <h1>Amenity Booking</h1>
        <p>Book society facilities for your personal use</p>
      </div>

      <div className="stats-grid">
        {amenities.map((a, idx) => (
          <motion.div 
            key={a.id} 
            className="card glass" 
            style={{ marginBottom: 0 }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
          >
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div className="stat-label" style={{ marginBottom: 0 }}>Facility</div>
                <Building2 size={20} className="text-muted" />
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>{a.name}</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', flex: 1, marginBottom: '1.5rem' }}>{a.description}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
                <Users size={16} />
                <span>Capacity: {a.capacity} persons</span>
              </div>
              <button className="btn btn-primary btn-full" onClick={() => setShowBooking(a)}>Book Now</button>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="card glass animated" style={{ marginTop: '3rem' }}>
        <div className="card-header">
          <h2 className="card-title">My Bookings</h2>
        </div>
        <div className="card-body">
          {loading ? <div className="loading"><RefreshCcw className="animated infinite" /></div> :
            bookings.length === 0 ? (
              <div className="empty-state">
                <Calendar size={48} className="text-muted" style={{ marginBottom: '1rem' }} />
                <p>You haven't made any bookings yet.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                {bookings.map((b, idx) => (
                  <motion.div 
                    key={b.id} 
                    className="glass animated"
                    style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--primary)' }}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ fontWeight: 700 }}>{b.amenity?.name}</span>
                      <span className={`badge ${b.status === 'Confirmed' ? 'badge-resolved' : 'badge-overdue'}`}>{b.status}</span>
                    </div>
                    <div style={{ display: 'grid', gap: '0.4rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={14} />
                        {new Date(b.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Clock size={14} />
                        {b.startTime} - {b.endTime}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )
          }
        </div>
      </div>

      <AnimatePresence>
        {showBooking && (
          <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowBooking(null)}>
            <motion.div 
              className="modal glass animated"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="modal-header">
                <h3>Book {showBooking.name}</h3>
                <button className="btn btn-secondary btn-sm" onClick={() => setShowBooking(null)}><XCircle size={18} /></button>
              </div>
              <form onSubmit={handleBook}>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Select Date</label>
                    <input type="date" required value={form.date} onChange={e => setForm({...form, date: e.target.value})} min={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Start Time</label>
                      <input type="time" required value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>End Time</label>
                      <input type="time" required value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowBooking(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Confirming...' : 'Confirm Booking'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
