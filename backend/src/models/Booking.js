const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Booking', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    residentId: { type: DataTypes.INTEGER, allowNull: false },
    amenityId: { type: DataTypes.INTEGER, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    startTime: { type: DataTypes.STRING, allowNull: false }, // e.g., "10:00"
    endTime: { type: DataTypes.STRING, allowNull: false },   // e.g., "12:00"
    status: { type: DataTypes.ENUM('Confirmed', 'Cancelled'), defaultValue: 'Confirmed' },
  });
};
