const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  createComplaint, getMyComplaints, getAllComplaints,
  updateStatus, updatePriority, flagOverdue, getDashboard,
} = require('../controllers/complaintController');

// Resident routes
router.post('/', authenticate, upload.single('photo'), createComplaint);
router.get('/my', authenticate, getMyComplaints);

// Admin routes
router.get('/', authenticate, requireAdmin, getAllComplaints);
router.get('/dashboard', authenticate, requireAdmin, getDashboard);
router.post('/flag-overdue', authenticate, requireAdmin, flagOverdue);
router.patch('/:id/status', authenticate, requireAdmin, updateStatus);
router.patch('/:id/priority', authenticate, requireAdmin, updatePriority);

module.exports = router;
