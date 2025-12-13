const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster');
const Admin = require('./Admin');

const EmployeeTask = sequelize.define('EmployeeTask', {
  task_id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true
  },
  employee_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: EmployeeMaster,
      key: 'employee_id'
    }
  },
  assigned_by: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: Admin,
      key: 'id'
    }
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  priority: {
    type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT'),
    defaultValue: 'MEDIUM'
  },
  status: {
    type: DataTypes.ENUM('TO_DO', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'BLOCKED'),
    defaultValue: 'TO_DO'
  },
  start_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  due_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  attachment_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, { 
  timestamps: false,
  tableName: 'HR_EMPLOYEE_TASKS',
  underscored: true
}); 

EmployeeTask.belongsTo(EmployeeMaster, { foreignKey: 'employee_id', as: 'employee' });
EmployeeTask.belongsTo(Admin, { foreignKey: 'assigned_by', as: 'assigner' });

module.exports = EmployeeTask;