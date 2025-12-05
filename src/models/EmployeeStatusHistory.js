const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeEmploymentDetails = require('./EmployeeEmploymentDetails');
const EmployeeMaster = require('./EmployeeMaster');

const EmployeeStatusHistory = sequelize.define('EmployeeStatusHistory', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true
  },
  employment_detail_id: { 
    type: DataTypes.BIGINT,   
    allowNull: false,
    references: {
      model: EmployeeEmploymentDetails,
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('On_Progress', 'Active', 'On_Notice', 'Resigned', 'Terminated', 'Retired'),
    allowNull: false,
    defaultValue: 'On_Progress'
  },
  change_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  reason: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  updated_by: {
    type: DataTypes.BIGINT,
    allowNull: true,
    references: {
      model: EmployeeMaster,
      key: 'employee_id'
    }
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_STATUS_HISTORY',
  underscored: true
});

EmployeeStatusHistory.belongsTo(EmployeeEmploymentDetails, { foreignKey: 'employment_detail_id', as: 'employment_details' });
EmployeeStatusHistory.belongsTo(EmployeeMaster, { foreignKey: 'updated_by', as: 'updated_by_employee' });

module.exports = EmployeeStatusHistory;