const getAmenities = async (req, res) => {
  const { Amenity } = require('../models');
  try {
    const amenities = await Amenity.findAll({ where: { isAvailable: true } });
    res.json(amenities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const bookAmenity = async (req, res) => {
  const { Amenity, Booking } = require('../models');
  try {
    const { amenityId, date, startTime, endTime } = req.body;
    
    // Check for existing booking at same time
    const existing = await Booking.findOne({ 
      where: { amenityId, date, startTime, status: 'Confirmed' } 
    });
    
    if (existing) return res.status(400).json({ message: 'Amenity already booked for this slot' });

    const booking = await Booking.create({
      residentId: req.user.id,
      amenityId,
      date,
      startTime,
      endTime,
      status: 'Confirmed'
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyBookings = async (req, res) => {
  const { Booking, Amenity } = require('../models');
  try {
    const bookings = await Booking.findAll({
      where: { residentId: req.user.id },
      include: [{ model: Amenity, as: 'amenity' }],
      order: [['date', 'DESC']]
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const cancelBooking = async (req, res) => {
  const { Booking } = require('../models');
  try {
    const booking = await Booking.findOne({ where: { id: req.params.id, residentId: req.user.id } });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    
    booking.status = 'Cancelled';
    await booking.save();
    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAmenities,
  bookAmenity,
  getMyBookings,
  cancelBooking
};
