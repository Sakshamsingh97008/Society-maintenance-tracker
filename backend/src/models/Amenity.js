const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Amenity', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    photoUrl: { type: DataTypes.STRING },
    capacity: { type: DataTypes.INTEGER, defaultValue: 1 },
    isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true },
  });
};
