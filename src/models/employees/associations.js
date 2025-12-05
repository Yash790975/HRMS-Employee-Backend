// associations.js - Updated with EmployeeStatusHistory
const EmployeeMaster = require('../EmployeeMaster');
const EmployeeEmploymentDetails = require('../EmployeeEmploymentDetails');
const EmployeeStatusHistory = require('../EmployeeStatusHistory');
const Department = require('../Department');
const Designation = require('../Designation');
const OfficeLocation = require('../OfficeLocation'); 
const EmployeePassportDetails = require('../EmployeePassportDetails');
const EmployeeRole = require('../EmployeeRole');
 
// Define all associations in one place
const defineAssociations = () => {
  // Employee Master to Employment Details (One-to-One) 
  EmployeeMaster.hasOne(EmployeeEmploymentDetails, { 
    foreignKey: 'employee_id', 
    as: 'employment_details'
  });
  
  EmployeeEmploymentDetails.belongsTo(EmployeeMaster, { 
    foreignKey: 'employee_id', 
    as: 'employee' 
  });

  // ✅ Employment Details to Status History (One-to-Many)
  // Note: The belongsTo is already defined in EmployeeStatusHistory model
  // We only need to define the hasMany here
  EmployeeEmploymentDetails.hasMany(EmployeeStatusHistory, {
    foreignKey: 'employment_detail_id',
    as: 'status_history'
  });

  // ✅ Employee Master to Status History (for updated_by)
  // Note: The belongsTo is already defined in EmployeeStatusHistory model
  // We only need to define the hasMany here
  EmployeeMaster.hasMany(EmployeeStatusHistory, {
    foreignKey: 'updated_by',
    as: 'updated_status_records'
  });

  // Role relationships (One-to-Many)
  EmployeeRole.hasMany(EmployeeEmploymentDetails, { 
    foreignKey: 'role_id', 
    as: 'employeesWithRole' 
  });
  
  EmployeeEmploymentDetails.belongsTo(EmployeeRole, { 
    foreignKey: 'role_id', 
    as: 'role' 
  });

  // Department associations
  Department.hasMany(EmployeeEmploymentDetails, { 
    foreignKey: 'department_id', 
    as: 'employees' 
  });

  EmployeeEmploymentDetails.belongsTo(Department, { 
    foreignKey: 'department_id', 
    as: 'department' 
  });
  
  // Designation associations
  EmployeeEmploymentDetails.belongsTo(Designation, { 
    foreignKey: 'designation_id', 
    as: 'designation' 
  });
  
  Designation.hasMany(EmployeeEmploymentDetails, { 
    foreignKey: 'designation_id', 
    as: 'employees' 
  });

  // Office Location associations
  EmployeeEmploymentDetails.belongsTo(OfficeLocation, { 
    foreignKey: 'reporting_location', 
    as: 'office_location' 
  });
  
  OfficeLocation.hasMany(EmployeeEmploymentDetails, { 
    foreignKey: 'reporting_location', 
    as: 'employees' 
  });

  // Passport Details associations
  EmployeePassportDetails.belongsTo(EmployeeMaster, { 
    foreignKey: 'employee_id', 
    as: 'employee' 
  });
    
  EmployeeMaster.hasMany(EmployeePassportDetails, { 
    foreignKey: 'employee_id', 
    as: 'passport_details' 
  });
};

module.exports = defineAssociations;  

















































// // associations.js - Create this file in your models/employees directory
// const EmployeeMaster = require('../EmployeeMaster');
// const EmployeeEmploymentDetails = require('../EmployeeEmploymentDetails');
// const Department = require('../Department');
// const Designation = require('../Designation');
// // const OfficeLocation = require('./OfficeLocation');
// const OfficeLocation = require('../OfficeLocation'); 
// const EmployeePassportDetails = require('../EmployeePassportDetails');
// const EmployeeRole = require('../EmployeeRole');
 
// // Define all associations in one place
// const defineAssociations = () => {
//   // Employee Master to Employment Details (One-to-One) 
//   EmployeeMaster.hasOne(EmployeeEmploymentDetails, { 
//     foreignKey: 'employee_id', 
//     // as: 'employmentDetails'
//     as: 'employment_details'
//   });
  
//   EmployeeEmploymentDetails.belongsTo(EmployeeMaster, { 
//     foreignKey: 'employee_id', 
//     as: 'employee' 
//   });


//   // Role relationships (One-to-Many)
//   EmployeeRole.hasMany(EmployeeEmploymentDetails, { 
//     foreignKey: 'role_id', 
//     as: 'employeesWithRole' 
//   });
  
//   EmployeeEmploymentDetails.belongsTo(EmployeeRole, { 
//     foreignKey: 'role_id', 
//     as: 'role' 
//   });


//   // Department associations
//   Department.hasMany(EmployeeEmploymentDetails, { 
//     foreignKey: 'department_id', 
//     as: 'employees' 
//   });


//   EmployeeEmploymentDetails.belongsTo(Department, { 
//     foreignKey: 'department_id', 
//     as: 'department' 
//   });
  
  
//   // Designation associations
//   EmployeeEmploymentDetails.belongsTo(Designation, { 
//     foreignKey: 'designation_id', 
//     as: 'designation' 
//   });
  
//   Designation.hasMany(EmployeeEmploymentDetails, { 
//     foreignKey: 'designation_id', 
//     as: 'employees' 
//   });

//   // Office Location associations
//   EmployeeEmploymentDetails.belongsTo(OfficeLocation, { 
//     foreignKey: 'reporting_location', 
//     as: 'office_location' 
//   });
  
//   OfficeLocation.hasMany(EmployeeEmploymentDetails, { 
//     foreignKey: 'reporting_location', 
//     as: 'employees' 
//   });


//   EmployeePassportDetails.belongsTo(EmployeeMaster, 
//     { foreignKey: 'employee_id', 
//       as: 'employee' 
//     });
    
//   EmployeeMaster.hasMany(EmployeePassportDetails, { 
//     foreignKey: 'employee_id', 
//     as: 'passport_details' 
//   });

  
// };

// module.exports = defineAssociations;

