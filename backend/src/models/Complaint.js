const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Complaint = sequelize.define('Complaint', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    category: {
      type: DataTypes.ENUM('Plumbing', 'Electrical', 'Structural', 'Cleaning', 'Security', 'Lift', 'Parking', 'Other'),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('Open', 'In Progress', 'Resolved'),
      defaultValue: 'Open',
    },
    priority: {
      type: DataTypes.ENUM('Low', 'Medium', 'High'),
      defaultValue: 'Low',
    },
    photoPath: { type: DataTypes.STRING },
    isOverdue: { type: DataTypes.BOOLEAN, defaultValue: false },
    resolvedAt: { type: DataTypes.DATE },
    residentId: { type: DataTypes.INTEGER, allowNull: false },
  });

  return Complaint;
};
