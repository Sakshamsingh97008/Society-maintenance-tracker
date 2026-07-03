const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Payment', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    residentId: { type: DataTypes.INTEGER, allowNull: false },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    month: { type: DataTypes.STRING, allowNull: false }, // e.g., "July"
    year: { type: DataTypes.INTEGER, allowNull: false }, // e.g., 2026
    status: { type: DataTypes.ENUM('Pending', 'Paid'), defaultValue: 'Pending' },
    paymentDate: { type: DataTypes.DATE },
    transactionId: { type: DataTypes.STRING },
  });
};
