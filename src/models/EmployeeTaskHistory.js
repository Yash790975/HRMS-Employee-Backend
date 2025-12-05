const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeTask = require('./EmployeeTasks');
const EmployeeMaster = require('./EmployeeMaster');
const Admin = require('./Admin');

const EmployeeTaskHistory = sequelize.define('EmployeeTaskHistory', {
  history_id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true
  },
  task_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: EmployeeTask,
      key: 'task_id'
    }
  },
  old_status: {
    type: DataTypes.ENUM('TO_DO', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'BLOCKED'),
    allowNull: true
  },
  new_status: {
    type: DataTypes.ENUM('TO_DO', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'BLOCKED'),
    allowNull: true
  },
  changed_by_employee_id: {
    type: DataTypes.BIGINT,
    allowNull: true,
    references: {
      model: EmployeeMaster,
      key: 'employee_id'
    }
  },
  changed_by_admin_id: {
    type: DataTypes.BIGINT,
    allowNull: true,
    references: {
      model: Admin,
      key: 'id'
    }
  },
  change_time: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_TASK_HISTORY',
  underscored: true
});

EmployeeTaskHistory.belongsTo(EmployeeTask, { foreignKey: 'task_id', as: 'task' });
EmployeeTaskHistory.belongsTo(EmployeeMaster, { foreignKey: 'changed_by_employee_id', as: 'employee' });
EmployeeTaskHistory.belongsTo(Admin, { foreignKey: 'changed_by_admin_id', as: 'admin' });

module.exports = EmployeeTaskHistory;