const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster');

const EmployeeInsuranceDetails = sequelize.define('EmployeeInsuranceDetails', {
  insurance_id: {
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
  self_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  self_dob: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  self_age: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  self_gender: {
    type: DataTypes.ENUM('M', 'F'),
    allowNull: true
  },
  marital_status: {
    type: DataTypes.ENUM('SINGLE', 'MARRIED'),
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_INSURANCE_DETAILS',
  underscored: true
});

EmployeeInsuranceDetails.belongsTo(EmployeeMaster, { foreignKey: 'employee_id' });

module.exports = EmployeeInsuranceDetails;