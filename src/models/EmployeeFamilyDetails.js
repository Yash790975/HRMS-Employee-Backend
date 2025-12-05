const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster');

const EmployeeFamilyDetails = sequelize.define('EmployeeFamilyDetails', {
  family_id: {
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
  fathers_full_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  fathers_dob: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  fathers_occupation: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  mothers_full_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  mothers_dob: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  mothers_occupation: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  spouse_full_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  spouse_dob: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  spouse_occupation: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_FAMILY_DETAILS',
  underscored: true
});

EmployeeFamilyDetails.belongsTo(EmployeeMaster, { foreignKey: 'employee_id' });

module.exports = EmployeeFamilyDetails;