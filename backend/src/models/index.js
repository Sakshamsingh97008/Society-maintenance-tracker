const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_PATH || path.join(__dirname, '../../database.sqlite'),
  logging: false,
});

// Import models
const User = require('./User')(sequelize);
const Complaint = require('./Complaint')(sequelize);
const ComplaintHistory = require('./ComplaintHistory')(sequelize);
const Notice = require('./Notice')(sequelize);
const Payment = require('./Payment')(sequelize);
const Amenity = require('./Amenity')(sequelize);
const Booking = require('./Booking')(sequelize);

// Associations
User.hasMany(Complaint, { foreignKey: 'residentId', as: 'complaints' });
Complaint.belongsTo(User, { foreignKey: 'residentId', as: 'resident' });

Complaint.hasMany(ComplaintHistory, { foreignKey: 'complaintId', as: 'history' });
ComplaintHistory.belongsTo(Complaint, { foreignKey: 'complaintId' });

User.hasMany(ComplaintHistory, { foreignKey: 'actorId', as: 'actions' });
ComplaintHistory.belongsTo(User, { foreignKey: 'actorId', as: 'actor' });

User.hasMany(Notice, { foreignKey: 'adminId', as: 'notices' });
Notice.belongsTo(User, { foreignKey: 'adminId', as: 'admin' });

User.hasMany(Payment, { foreignKey: 'residentId', as: 'payments' });
Payment.belongsTo(User, { foreignKey: 'residentId', as: 'resident' });

User.hasMany(Booking, { foreignKey: 'residentId', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'residentId', as: 'resident' });

Amenity.hasMany(Booking, { foreignKey: 'amenityId', as: 'bookings' });
Booking.belongsTo(Amenity, { foreignKey: 'amenityId', as: 'amenity' });

module.exports = { sequelize, User, Complaint, ComplaintHistory, Notice, Payment, Amenity, Booking };
