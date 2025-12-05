const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmployeeRole = sequelize.define('EmployeeRole', { 
  role_id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true  
  },
  role_name: { 
    type: DataTypes.STRING(250),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true
    }
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_ROLE',
  underscored: true
});

module.exports = EmployeeRole;