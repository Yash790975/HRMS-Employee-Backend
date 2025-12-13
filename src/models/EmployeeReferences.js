const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster');

const EmployeeReferences = sequelize.define('EmployeeReferences', {
  reference_id: {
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
  reference_name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  reference_mobile_number: {
    type: DataTypes.CHAR(15),
    allowNull: true
  },
  area: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  organization: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  relationship_with_reference: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_REFERENCES',
  underscored: true
});

EmployeeReferences.belongsTo(EmployeeMaster, { foreignKey: 'employee_id' });

module.exports = EmployeeReferences;