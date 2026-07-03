const API_BASE = process.env.REACT_APP_API_URL || '/api';

const getToken = () => localStorage.getItem('token');

const headers = (isFormData = false) => {
  const h = { Authorization: `Bearer ${getToken()}` };
  if (!isFormData) h['Content-Type'] = 'application/json';
  return h;
};

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || data.message || 'Request failed');
  return data;
};

export const api = {
  // Auth
  register: (body) => fetch(`${API_BASE}/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(handleResponse),
  login: (body) => fetch(`${API_BASE}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(handleResponse),
  getProfile: () => fetch(`${API_BASE}/auth/profile`, { headers: headers() }).then(handleResponse),

  // Complaints
  createComplaint: (formData) => fetch(`${API_BASE}/complaints`, { method: 'POST', headers: headers(true), body: formData }).then(handleResponse),
  getMyComplaints: () => fetch(`${API_BASE}/complaints/my`, { headers: headers() }).then(handleResponse),
  getAllComplaints: (params = '') => fetch(`${API_BASE}/complaints?${params}`, { headers: headers() }).then(handleResponse),
  getDashboard: () => fetch(`${API_BASE}/complaints/dashboard`, { headers: headers() }).then(handleResponse),
  updateStatus: (id, body) => fetch(`${API_BASE}/complaints/${id}/status`, { method: 'PATCH', headers: headers(), body: JSON.stringify(body) }).then(handleResponse),
  updatePriority: (id, body) => fetch(`${API_BASE}/complaints/${id}/priority`, { method: 'PATCH', headers: headers(), body: JSON.stringify(body) }).then(handleResponse),
  flagOverdue: () => fetch(`${API_BASE}/complaints/flag-overdue`, { method: 'POST', headers: headers() }).then(handleResponse),

  // Notices
  getNotices: () => fetch(`${API_BASE}/notices`, { headers: headers() }).then(handleResponse),
  createNotice: (body) => fetch(`${API_BASE}/notices`, { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(handleResponse),
  deleteNotice: (id) => fetch(`${API_BASE}/notices/${id}`, { method: 'DELETE', headers: headers() }).then(handleResponse),

  // Payments
  getMyPayments: () => fetch(`${API_BASE}/payments/my`, { headers: headers() }).then(handleResponse),
  payDues: (body) => fetch(`${API_BASE}/payments/pay`, { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(handleResponse),
  getAllPayments: () => fetch(`${API_BASE}/payments`, { headers: headers() }).then(handleResponse),
  createBill: (body) => fetch(`${API_BASE}/payments/bill`, { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(handleResponse),

  // Amenities
  getAmenities: () => fetch(`${API_BASE}/amenities`, { headers: headers() }).then(handleResponse),
  bookAmenity: (body) => fetch(`${API_BASE}/amenities/book`, { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(handleResponse),
  getMyBookings: () => fetch(`${API_BASE}/amenities/my-bookings`, { headers: headers() }).then(handleResponse),
  cancelBooking: (id) => fetch(`${API_BASE}/amenities/bookings/${id}/cancel`, { method: 'PATCH', headers: headers() }).then(handleResponse),
};
