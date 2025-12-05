const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster'); 

const EmployeeSkills = sequelize.define('EmployeeSkills', {
  skill_id: {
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
  skill_area: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  skills_acquired: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  certification_grade: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  project_summary: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_SKILLS',
  underscored: true
});

EmployeeSkills.belongsTo(EmployeeMaster, { foreignKey: 'employee_id' });

module.exports = EmployeeSkills;