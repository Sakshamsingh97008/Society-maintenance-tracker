const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Notice = sequelize.define('Notice', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    content: { type: DataTypes.TEXT, allowNull: false },
    isImportant: { type: DataTypes.BOOLEAN, defaultValue: false },
    adminId: { type: DataTypes.INTEGER, allowNull: false },
  });

  return Notice;
};
