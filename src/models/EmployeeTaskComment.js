const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeTask = require('./EmployeeTasks');
const EmployeeMaster = require('./EmployeeMaster');
const Admin = require('./Admin');

const EmployeeTaskComment = sequelize.define('EmployeeTaskComment', {
  comment_id: {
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
  commented_by_employee_id: {
    type: DataTypes.BIGINT,
    allowNull: true,
    references: {
      model: EmployeeMaster,
      key: 'employee_id'
    }
  },
  commented_by_admin_id: {
    type: DataTypes.BIGINT,
    allowNull: true,
    references: {
      model: Admin,
      key: 'id'
    }
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_TASK_COMMENTS',
  underscored: true
});

EmployeeTaskComment.belongsTo(EmployeeTask, { foreignKey: 'task_id', as: 'task' });
EmployeeTaskComment.belongsTo(EmployeeMaster, { foreignKey: 'commented_by_employee_id', as: 'employee' });
EmployeeTaskComment.belongsTo(Admin, { foreignKey: 'commented_by_admin_id', as: 'admin' });

module.exports = EmployeeTaskComment;