const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Designation = sequelize.define('Designation', {
  id: {
    type: DataTypes.INTEGER,  
    autoIncrement: true,
    primaryKey: true
  },
  name: { 
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {  
      notEmpty: true
    }
  }
}, {   
  timestamps: false,
  tableName: 'HR_DESIGNATION',  
  underscored: true  
});

module.exports = Designation;

