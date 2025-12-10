const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmployeeLeaveType = sequelize.define('EmployeeLeaveType', {
  leave_type_id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  leave_type_name: {
    type: DataTypes.STRING(100), 
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_LEAVE_TYPES',
  underscored: true
});

module.exports = EmployeeLeaveType;