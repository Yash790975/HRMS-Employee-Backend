const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster');

const EmployeeBankAccountDetails = sequelize.define('EmployeeBankAccountDetails', {
  bank_id: {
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
  account_holder_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  registered_mobile_number: {
    type: DataTypes.CHAR(15),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  account_number: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true
    }
  },
  ifsc_code: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  bank_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  branch_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  account_type: {
    type: DataTypes.ENUM('SAVINGS', 'CURRENT', 'SALARY', 'NRI'),
    allowNull: false
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_BANK_ACCOUNT_DETAILS',
  underscored: true
});

EmployeeBankAccountDetails.belongsTo(EmployeeMaster, { foreignKey: 'employee_id' });

module.exports = EmployeeBankAccountDetails;