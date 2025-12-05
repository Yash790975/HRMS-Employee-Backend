const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster');

const EmployeeDocumentChecklist = sequelize.define('EmployeeDocumentChecklist', {
  checklist_id: {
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
  passport_size_photo_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  resume_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  signed_offer_letter_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  cheque_for_trainee_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  medical_certificate_for_trainee_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  pan_card_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  aadhaar_card_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  passport_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  tenth_marks_card_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  twelfth_marks_card_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  degree_marks_card_certificate_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  master_marks_card_certificate_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  current_local_address_proof_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  permanent_address_proof_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  experience_letter_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  relieving_letter_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  
    last_3months_payslip_url: {
      type: DataTypes.JSON, // This allows both single strings and arrays
      allowNull: true,
      get() {
        // Custom getter to handle both string and array values
        const rawValue = this.getDataValue('last_3months_payslip_url');
        if (rawValue === null || rawValue === undefined) {
          return null;
        }
        // If it's already parsed (array or string), return as is
        if (Array.isArray(rawValue) || typeof rawValue === 'string') {
          return rawValue;
        }
        // If it's a stringified JSON, parse it
        try {
          return JSON.parse(rawValue);
        } catch (e) {
          return rawValue;
        }
      },
      set(value) {
        // Custom setter to handle both string and array values
        if (value === null || value === undefined) {
          this.setDataValue('last_3months_payslip_url', null);
        } else if (Array.isArray(value)) {
          this.setDataValue('last_3months_payslip_url', value);
        } else {
          this.setDataValue('last_3months_payslip_url', value);
        }
      }
    }, 
  physical_verification_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  updated_at: { 
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'HR_EMPLOYEE_DOCUMENT_CHECKLIST',
  underscored: true
});

EmployeeDocumentChecklist.belongsTo(EmployeeMaster, { foreignKey: 'employee_id' });

module.exports = EmployeeDocumentChecklist; 