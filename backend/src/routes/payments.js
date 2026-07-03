const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/my', authenticate, paymentController.getMyPayments);
router.post('/pay', authenticate, paymentController.payDues);
router.get('/', authenticate, requireAdmin, paymentController.getAllPayments);
router.post('/bill', authenticate, requireAdmin, paymentController.createBill);

module.exports = router;
