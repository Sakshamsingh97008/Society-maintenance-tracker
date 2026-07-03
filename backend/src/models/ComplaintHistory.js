const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ComplaintHistory = sequelize.define('ComplaintHistory', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    complaintId: { type: DataTypes.INTEGER, allowNull: false },
    actorId: { type: DataTypes.INTEGER, allowNull: false },
    fromStatus: { type: DataTypes.STRING },
    toStatus: { type: DataTypes.STRING },
    fromPriority: { type: DataTypes.STRING },
    toPriority: { type: DataTypes.STRING },
    note: { type: DataTypes.TEXT },
    action: {
      type: DataTypes.ENUM('created', 'status_changed', 'priority_changed', 'flagged_overdue', 'updated'),
      allowNull: false,
    },
  });

  return ComplaintHistory;
};
