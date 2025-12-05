const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Department = sequelize.define('Department', {
  id: {
    type: DataTypes.INTEGER, 
    autoIncrement: true,
    primaryKey: true
  },
  name: {             
    type: DataTypes.STRING(255),
    allowNull: false, 
    unique: true,
    validate: {
      notEmpty: true
    }
  }
}, {
  timestamps: false,
  tableName: 'HR_DEPARTMENT',
  underscored: true
});

module.exports = Department;