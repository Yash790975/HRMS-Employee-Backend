const { DataTypes } = require('sequelize');
const sequelize = require('../config/database')

const Admin = sequelize.define('Admin', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true, 
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: "Admin name is required"
      }
    },
    get() {
      const rawValue = this.getDataValue('name');
      return rawValue ? rawValue.trim() : rawValue;
    }
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: {
        msg: "Email is required"
      },
      isEmail: {
        msg: "Must be a valid email address"
      }
    }
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: "Password is required"
      }
    }
  },
  passkey: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: { 
      notEmpty: { 
        msg: "Key is required"
      }
    },
    get() {
      const rawValue = this.getDataValue('passkey');
      return rawValue ? rawValue.trim() : rawValue;
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'admin',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  indexes: [
    {
      unique: true,
      fields: ['email']
    }
  ]
});

module.exports = Admin;



