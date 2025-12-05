const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster');

const EmployeeChildrenDetails = sequelize.define('EmployeeChildrenDetails', {
  child_id: {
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
  child_number: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  child_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  child_dob: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  child_age: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  child_gender: {
    type: DataTypes.ENUM('M', 'F'),
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_CHILDREN_DETAILS',
  underscored: true
});

EmployeeChildrenDetails.belongsTo(EmployeeMaster, { foreignKey: 'employee_id' });

module.exports = EmployeeChildrenDetails;