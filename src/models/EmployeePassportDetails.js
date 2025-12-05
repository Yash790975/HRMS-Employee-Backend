const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster');

const EmployeePassportDetails = sequelize.define('EmployeePassportDetails', {
  passport_id: {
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
  passport_number: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  place_of_issue: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  date_of_issue: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  date_of_expiry: {
    type: DataTypes.DATEONLY,
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_PASSPORT_DETAILS',
  underscored: true
});

EmployeePassportDetails.belongsTo(EmployeeMaster, { foreignKey: 'employee_id' });

module.exports = EmployeePassportDetails; 