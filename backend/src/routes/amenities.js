const express = require('express');
const router = express.Router();
const amenityController = require('../controllers/amenityController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, amenityController.getAmenities);
router.post('/book', authenticate, amenityController.bookAmenity);
router.get('/my-bookings', authenticate, amenityController.getMyBookings);
router.patch('/bookings/:id/cancel', authenticate, amenityController.cancelBooking);

module.exports = router;
