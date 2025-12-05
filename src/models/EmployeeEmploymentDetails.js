const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const EmployeeMaster = require('./EmployeeMaster');

const Department = require('./Department');
const Designation = require('./Designation');
const OfficeLocation = require('./OfficeLocation');
// const EmployeeRole = require('../EmployeeRole');
const EmployeeRole = require('./EmployeeRole') 

const EmployeeEmploymentDetails = sequelize.define('EmployeeEmploymentDetails', {
  id: {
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
  date_of_joining: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  department_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Department,
      key: 'id'
    }
  },
  designation_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Designation,
      key: 'id'
    }
  },
  
  reporting_location: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: OfficeLocation,
      key: 'id'
    }
  },
  role_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: EmployeeRole,
      key: 'role_id' 
    }
  },

  // role_name: {
  //   type: DataTypes.ENUM('EMPLOYEE', 'MANAGER', 'HR', 'FINANCE', 'IT', 'ADMIN'),
  //   allowNull: false
  // },

  employment_type: {
    type: DataTypes.ENUM('FULL_TIME', 'PART_TIME', 'INTERN'),
    allowNull: false
  },
  work_location_type: { 
    type: DataTypes.ENUM('ONSITE', 'REMOTE', 'HYBRID'),
    allowNull: true
  },
  probation_period_days: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  probation_start_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  probation_end_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  probation_confirmation_status: {
    type: DataTypes.ENUM('Pending', 'Confirmed', 'Rejected', 'Extended', 'In_Review'),
    defaultValue: 'Pending'
  },
  confirmation_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  is_probation: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  is_confirmed_employee: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  // recruiter_id: {
  //   type: DataTypes.BIGINT,
  //   allowNull: true,
  //   references: {
  //     model: EmployeeMaster,
  //     key: 'employee_id'
  //   }
  // },
  verification_status: {
    type: DataTypes.ENUM('Pending', 'In_Review', 'Approved', 'Rejected'),
    defaultValue: 'Pending'
  },
  // holiday_category: {
  //   type: DataTypes.STRING(100),
  //   allowNull: true
  // },
  official_email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  previous_experience: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  tenure_with_digicomm: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  overall_experience: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  salary_structure_id: {
    type: DataTypes.BIGINT,
    allowNull: true
  },
  ctc_amount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: true
  },
  payroll_status: {
    type: DataTypes.ENUM('Pending', 'Active', 'Hold'),
    defaultValue: 'Pending'
  },
  pf_number: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  esi_number: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  // it_clearance_status: {
  //   type: DataTypes.ENUM('Pending', 'Completed'),
  //   defaultValue: 'Pending'
  // },
  // finance_clearance_status: {
  //   type: DataTypes.ENUM('Pending', 'Completed'),
  //   defaultValue: 'Pending'
  // },
  // is_completed: {
  //   type: DataTypes.BOOLEAN,
  //   defaultValue: false
  // },
  // is_active: {
  //   type: DataTypes.BOOLEAN,
  //   defaultValue: true
  // },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  // tableName: 'hr_employee_employment_details',
  tableName: 'HR_EMPLOYEE_EMPLOYMENT_DETAILS',
  underscored: true
});

// Associations
// EmployeeEmploymentDetails.belongsTo(EmployeeMaster, { foreignKey: 'employee_id', as: 'employee' });
// EmployeeEmploymentDetails.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });
// EmployeeEmploymentDetails.belongsTo(Designation, { foreignKey: 'designation_id', as: 'designation' });
// EmployeeEmploymentDetails.belongsTo(OfficeLocation, { foreignKey: 'reporting_location', as: 'office_location' });
// EmployeeEmploymentDetails.belongsTo(EmployeeMaster, { foreignKey: 'reporting_manager_id', as: 'reporting_manager' });
// EmployeeEmploymentDetails.belongsTo(EmployeeMaster, { foreignKey: 'reporting_hr_id', as: 'reporting_hr' });
// EmployeeEmploymentDetails.belongsTo(EmployeeMaster, { foreignKey: 'recruiter_id', as: 'recruiter' });
// EmployeeEmploymentDetails.belongsTo(EmployeeRole, { foreignKey: 'role_id', as: 'role' });

module.exports = EmployeeEmploymentDetails;



// const { DataTypes } = require('sequelize');
// const sequelize = require('../../config/database');
// const EmployeeMaster = require('./EmployeeMaster');
// const Department = require('./Department');
// const Designation = require('./Designation');
// const OfficeLocation = require('./OfficeLocation');


// const EmployeeEmploymentDetails = sequelize.define('EmployeeEmploymentDetails', {
//   id: {
//     type: DataTypes.BIGINT,
//     autoIncrement: true,
//     primaryKey: true
//   },
//   employee_id: {
//     type: DataTypes.BIGINT,
//     allowNull: false,
//     references: {
//       model: EmployeeMaster,
//       key: 'employee_id'
//     }
//   },
//   date_of_joining: {
//     type: DataTypes.DATEONLY,
//     allowNull: false
//   },
//   department_id: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: {
//       model: Department,
//       key: 'id'
//     }
//   },
//   designation_id: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: {
//       model: Designation,
//       key: 'id'
//     }
//   },
//   reporting_manager_id: {
//     type: DataTypes.BIGINT,
//     allowNull: false,
//     references: {
//       model: EmployeeMaster,
//       key: 'employee_id'
//     }
//   },
//   reporting_hr_id: {
//     type: DataTypes.BIGINT,
//     allowNull: false,
//     references: {   
//       model: EmployeeMaster,
//       key: 'employee_id'
//     }
//   },

//   reporting_location: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: {
//       model: OfficeLocation,
//       key: 'id'
//     }
//   },
 
//   employee_role: {
//     type: DataTypes.ENUM('EMPLOYEE', 'MANAGER', 'HR', 'FINANCE', 'IT', 'ADMIN'),
//     allowNull: false
//   },

//   employment_type: {
//     type: DataTypes.ENUM('FULL_TIME', 'PART_TIME', 'INTERN'),
//     allowNull: false
//   },
  
//   work_location_type: {
//     type: DataTypes.ENUM('ONSITE', 'REMOTE', 'HYBRID'),
//     allowNull: true
//   },
//   probation_period_days: {
//     type: DataTypes.INTEGER,
//     allowNull: true
//   },
//   probation_start_date: {
//     type: DataTypes.DATEONLY,
//     allowNull: true
//   },
//   probation_end_date: {
//     type: DataTypes.DATEONLY,
//     allowNull: true
//   },
//   probation_confirmation_status: {
//     type: DataTypes.ENUM('Pending', 'Confirmed', 'Rejected', 'Extended', 'In_Review'),
//     defaultValue: 'Pending'
//   },
//   confirmation_date: {
//     type: DataTypes.DATEONLY,
//     allowNull: true
//   },
//   is_probation: {
//     type: DataTypes.BOOLEAN,
//     defaultValue: true
//   },
//   is_confirmed_employee: {
//     type: DataTypes.BOOLEAN,
//     defaultValue: false
//   },
//   recruiter_id: {
//     type: DataTypes.BIGINT,
//     allowNull: true,
//     references: {
//       model: EmployeeMaster,
//       key: 'employee_id'
//     }
//   },
//   verification_status: {
//     type: DataTypes.ENUM('Pending', 'In_Review', 'Approved', 'Rejected'),
//     defaultValue: 'Pending'
//   },
//   holiday_category: {
//     type: DataTypes.STRING(100),
//     allowNull: true
//   },
//   official_email: {
//     type: DataTypes.STRING(255),
//     allowNull: true,
//     unique: true,
//     validate: {
//       isEmail: true
//     }
//   },
//   previous_experience: {
//     type: DataTypes.DECIMAL(5, 2),
//     allowNull: true
//   },
//   tenure_with_digicomm: {
//     type: DataTypes.DECIMAL(5, 2),
//     allowNull: true
//   },
//   overall_experience: {
//     type: DataTypes.DECIMAL(5, 2),
//     allowNull: true
//   },
//   is_active: {
//     type: DataTypes.BOOLEAN,
//     defaultValue: true
//   }, 
//   created_at: {
//     type: DataTypes.DATE,
//     defaultValue: DataTypes.NOW
//   },
//   updated_at: {
//     type: DataTypes.DATE,
//     defaultValue: DataTypes.NOW
//   }
// }, {
//   timestamps: false,
//   tableName: 'HR_EMPLOYEE_EMPLOYMENT_DETAILS',
//   underscored: true
// });

// // Associations
// // EmployeeEmploymentDetails.belongsTo(EmployeeMaster, { foreignKey: 'employee_id', as: 'employee' });
// // EmployeeEmploymentDetails.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });
// // EmployeeEmploymentDetails.belongsTo(Designation, { foreignKey: 'designation_id', as: 'designation' });
// // EmployeeEmploymentDetails.belongsTo(OfficeLocation, { foreignKey: 'reporting_location', as: 'office_location' });
// // EmployeeEmploymentDetails.belongsTo(EmployeeMaster, { foreignKey: 'reporting_manager_id', as: 'reporting_manager' });
// // EmployeeEmploymentDetails.belongsTo(EmployeeMaster, { foreignKey: 'reporting_hr_id', as: 'reporting_hr' });
// // EmployeeEmploymentDetails.belongsTo(EmployeeMaster, { foreignKey: 'recruiter_id', as: 'recruiter' });

// module.exports = EmployeeEmploymentDetails;