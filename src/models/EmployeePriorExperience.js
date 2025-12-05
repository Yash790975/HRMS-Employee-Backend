const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster');

const EmployeePriorExperience = sequelize.define('EmployeePriorExperience', {
  experience_id: {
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
  post_held: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  department_function: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  company_name_size: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  tenure_years_months: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_PRIOR_EXPERIENCE',
  underscored: true
});

EmployeePriorExperience.belongsTo(EmployeeMaster, { foreignKey: 'employee_id' });

module.exports = EmployeePriorExperience;