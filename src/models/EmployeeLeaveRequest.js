const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster');
const EmployeeLeaveType = require('./EmployeeLeaveType');
const Admin = require('./Admin');

const EmployeeLeaveRequest = sequelize.define('EmployeeLeaveRequest', {
  leave_id: {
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
  leave_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: EmployeeLeaveType,
      key: 'leave_type_id'
    }
  },
  start_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  end_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  total_days: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  attachment_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'),
    defaultValue: 'PENDING'
  },
  approved_by: {
    type: DataTypes.BIGINT,
    allowNull: true,
    references: {
      model: Admin,
      key: 'id'
    }
  },
  approved_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  leave_approval_status: {
    type: DataTypes.TEXT,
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
  tableName: 'HR_EMPLOYEE_LEAVE_REQUESTS',
  underscored: true
});

EmployeeLeaveRequest.belongsTo(EmployeeMaster, { foreignKey: 'employee_id', as: 'employee' });
EmployeeLeaveRequest.belongsTo(EmployeeLeaveType, { foreignKey: 'leave_type_id', as: 'leaveType' });
EmployeeLeaveRequest.belongsTo(Admin, { foreignKey: 'approved_by', as: 'approver' });

module.exports = EmployeeLeaveRequest;