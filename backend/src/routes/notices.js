const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const { getNotices, createNotice, deleteNotice } = require('../controllers/noticeController');

router.get('/', authenticate, getNotices);
router.post('/', authenticate, requireAdmin, createNotice);
router.delete('/:id', authenticate, requireAdmin, deleteNotice);

module.exports = router;
