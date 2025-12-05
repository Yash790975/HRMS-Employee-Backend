const { DataTypes } = require('sequelize');
// const sequelize = require('../../config/database');
const sequelize = require('../config/database')

const OfficeLocation = sequelize.define('OfficeLocation', {
  id: { 
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  }, 
  name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: true
    } 
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  state: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  country: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  full_address: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  pincode: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  latitude: {
    type: DataTypes.DECIMAL(13, 7),
    allowNull: true
  },
  longitude: {
    type: DataTypes.DECIMAL(13, 7),
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'HR_OFFICES_LOCATION',
  underscored: true
});

module.exports = OfficeLocation;