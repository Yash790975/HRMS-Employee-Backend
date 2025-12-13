const Joi = require('joi');
const Gender = require('../enums/Gender');
const MaritalStatus = require('../enums/MaritalStatus');

const employeeMasterSchema = Joi.object({ 
  employee_mobile_number: Joi.string().pattern(/^[0-9]{10,15}$/).required().messages({
    'string.base': 'Mobile number must contain only digits.',
    'string.pattern.base': 'Please enter a valid mobile number with 10-15 digits (e.g., 9876543210).',
    'string.empty': 'Mobile number cannot be empty.',
    'any.required': 'Mobile number is required for contact purposes.'
  }),
  
  alternate_mobile_number: Joi.string().pattern(/^[0-9]{10,15}$/).allow('', null).messages({
    'string.base': 'Alternate mobile number must contain only digits.',
    'string.pattern.base': 'Please enter a valid alternate mobile number with 10-15 digits.'
  }),
 
  first_name: Joi.string().max(100).required().messages({
    'string.base': 'First name must be text only.',
    'string.empty': 'Please enter the first name.',
    'any.required': 'First name is required.',
    'string.max': 'First name cannot exceed 100 characters.'
  }),

  middle_name: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Middle name must be text only.',
    'string.max': 'Middle name cannot exceed 100 characters.'
  }),

  last_name: Joi.string().max(100).required().messages({
    'string.base': 'Last name must be text only.',
    'string.empty': 'Please enter the last name.',
    'any.required': 'Last name is required.',
    'string.max': 'Last name cannot exceed 100 characters.'
  }),

  gender: Joi.string().valid(...Object.values(Gender)).required().messages({
    'any.only': 'Please select a valid gender from the available options.',
    'any.required': 'Gender selection is required.'
  }),

  birth_place: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Birth place must be text only.',
    'string.max': 'Birth place cannot exceed 100 characters.'
  }),

  date_of_birth: Joi.string()
    .pattern(/^(\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})$/)
    .required()
    .custom((value, helpers) => {
      const normalized = value.replace(/\//g, '-');
      const date = new Date(normalized);
      if (isNaN(date.getTime())) {
        return helpers.error('date.base');
      }
      return value;
    })
    .messages({
      'string.pattern.base': 'Date of birth must be in YYYY-MM-DD or DD/MM/YYYY format.',
      'date.base': 'Please enter a valid date of birth in the correct format.',
      'any.required': 'Date of birth is required.'
    }),

  age: Joi.number().integer().min(18).max(65).required().messages({
    'number.base': 'Age must be a valid number.',
    'number.integer': 'Age must be a whole number.',
    'number.min': 'Employee must be at least 18 years old.',
    'number.max': 'Age cannot exceed 65 years.',
    'any.required': 'Age is required.'
  }),

  blood_group: Joi.string().max(10).allow('', null).messages({
    'string.base': 'Blood group must be text only (e.g., A+, B-, O+).',
    'string.max': 'Blood group cannot exceed 10 characters.'
  }),

  marital_status: Joi.string().valid(...Object.values(MaritalStatus)).required().messages({
    'any.only': 'Please select a valid marital status.',
    'any.required': 'Marital status is required.'
  }),

  spouse_name: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Spouse name must be text only.',
    'string.max': 'Spouse name cannot exceed 100 characters.'
  }),

  aadhaar_number: Joi.string().max(20).required().messages({
    'string.base': 'Aadhaar number must be entered as text.',
    'string.max': 'Aadhaar number format appears incorrect (maximum 20 characters).',
    'string.empty': 'Please enter the Aadhaar number.',
    'any.required': 'Aadhaar number is mandatory.'
  }),

  pan_number: Joi.string().max(20).required().messages({
    'string.base': 'PAN number must be entered as text.',
    'string.max': 'PAN number format appears incorrect (maximum 20 characters).',
    'string.empty': 'Please enter the PAN number.',
    'any.required': 'PAN number is mandatory.'
  }),

  personal_email: Joi.string().email().max(255).required().messages({
    'string.email': 'Please enter a valid email address (e.g., user@example.com).',
    'string.max': 'Email address is too long (maximum 255 characters).',
    'string.empty': 'Please enter the personal email address.',
    'any.required': 'Personal email is required.'
  }),

  alternative_email: Joi.string().email().max(255).allow('', null).messages({
    'string.email': 'Please enter a valid alternative email address.',
    'string.max': 'Alternative email address is too long (maximum 255 characters).'
  }),

  password: Joi.string()
    .min(8)
    // .required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      // 'any.required': 'Password is required'
  }),

  nationality: Joi.string().max(50).required().messages({
    'string.base': 'Nationality must be text only.',
    'string.max': 'Nationality cannot exceed 50 characters.',
    'string.empty': 'Please enter the nationality.',
    'any.required': 'Nationality is required.'
  }),
 
  religion: Joi.string().max(50).allow('', null).messages({
    'string.base': 'Religion must be text only.',
    'string.max': 'Religion cannot exceed 50 characters.'
  }),

  hobbies: Joi.string().allow('', null).messages({
    'string.base': 'Hobbies must be entered as text.'
  }),

  university_name: Joi.string().allow('', null).messages({
    'string.base': 'University name must be entered as text.'
  }),

  current_full_address: Joi.string().required().messages({
    'string.base': 'Current address must be entered as text.',
    'string.empty': 'Please enter the complete current address.',
    'any.required': 'Current full address is required.'
  }),

  current_city: Joi.string().max(100).required().messages({
    'string.base': 'Current city must be text only.',
    'string.empty': 'Please enter the current city.',
    'any.required': 'Current city is required.',
    'string.max': 'City name cannot exceed 100 characters.'
  }),

  current_district: Joi.string().max(100).required().messages({
    'string.base': 'Current district must be text only.',
    'string.empty': 'Please enter the current district.',
    'any.required': 'Current district is required.',
    'string.max': 'District name cannot exceed 100 characters.'
  }),

  current_state: Joi.string().max(100).required().messages({
    'string.base': 'Current state must be text only.',
    'string.empty': 'Please enter the current state.',
    'any.required': 'Current state is required.',
    'string.max': 'State name cannot exceed 100 characters.'
  }),

  current_country: Joi.string().max(100).required().messages({
    'string.base': 'Current country must be text only.',
    'string.empty': 'Please enter the current country.',
    'any.required': 'Current country is required.',
    'string.max': 'Country name cannot exceed 100 characters.'
  }),

  current_pin_code: Joi.string().max(10).required().messages({
    'string.base': 'Current PIN code must be entered as text.',
    'string.max': 'PIN code format appears incorrect (maximum 10 characters).',
    'string.empty': 'Please enter the current PIN code.',
    'any.required': 'Current PIN code is required.'
  }),

  permanent_full_address: Joi.string().required().messages({
    'string.base': 'Permanent address must be entered as text.',
    'string.empty': 'Please enter the complete permanent address.',
    'any.required': 'Permanent full address is required.'
  }),

  permanent_city: Joi.string().max(100).required().messages({
    'string.base': 'Permanent city must be text only.',
    'string.empty': 'Please enter the permanent city.',
    'any.required': 'Permanent city is required.',
    'string.max': 'City name cannot exceed 100 characters.'
  }),

  permanent_district: Joi.string().max(100).required().messages({
    'string.base': 'Permanent district must be text only.',
    'string.empty': 'Please enter the permanent district.',
    'any.required': 'Permanent district is required.',
    'string.max': 'District name cannot exceed 100 characters.'
  }),

  permanent_state: Joi.string().max(100).required().messages({
    'string.base': 'Permanent state must be text only.',
    'string.empty': 'Please enter the permanent state.',
    'any.required': 'Permanent state is required.',
    'string.max': 'State name cannot exceed 100 characters.'
  }),

  permanent_country: Joi.string().max(100).required().messages({
    'string.base': 'Permanent country must be text only.',
    'string.empty': 'Please enter the permanent country.',
    'any.required': 'Permanent country is required.',
    'string.max': 'Country name cannot exceed 100 characters.'
  }),

  permanent_pin_code: Joi.string().max(10).required().messages({
    'string.base': 'Permanent PIN code must be entered as text.',
    'string.max': 'PIN code format appears incorrect (maximum 10 characters).',
    'string.empty': 'Please enter the permanent PIN code.',
    'any.required': 'Permanent PIN code is required.'
  }),

  emergency_contact_name1: Joi.string().max(100).required().messages({
    'string.base': 'Primary emergency contact name must be text only.',
    'string.empty': 'Please enter the name of the primary emergency contact.',
    'any.required': 'Primary emergency contact name is required.',
    'string.max': 'Emergency contact name cannot exceed 100 characters.'
  }),

  emergency_contact_relationship1: Joi.string().max(100).required().messages({
    'string.base': 'Primary emergency contact relationship must be text only.',
    'string.empty': 'Please specify the relationship with the primary emergency contact.',
    'any.required': 'Relationship with primary emergency contact is required.',
    'string.max': 'Relationship description cannot exceed 100 characters.'
  }),

  emergency_contact_number1: Joi.string().pattern(/^[0-9]{10,15}$/).required().messages({
    'string.base': 'Primary emergency contact number must contain only digits.',
    'string.pattern.base': 'Please enter a valid primary emergency contact number with 10-15 digits.',
    'string.empty': 'Please enter the primary emergency contact number.',
    'any.required': 'Primary emergency contact number is required.'
  }),

  emergency_contact_name2: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Secondary emergency contact name must be text only.',
    'string.max': 'Secondary emergency contact name cannot exceed 100 characters.'
  }),

  emergency_contact_relationship2: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Secondary emergency contact relationship must be text only.',
    'string.max': 'Relationship description cannot exceed 100 characters.'
  }),

  emergency_contact_number2: Joi.string().pattern(/^[0-9]{10,15}$/).allow('', null).messages({
    'string.base': 'Secondary emergency contact number must contain only digits.',
    'string.pattern.base': 'Please enter a valid secondary emergency contact number with 10-15 digits.'
  }),

  is_active: Joi.boolean().messages({
    'boolean.base': 'Active status must be true or false.'
  })
});

// Employment details schema (unchanged)
const employeeEmploymentDetailsSchema = Joi.object({
  date_of_joining: Joi.date().required().messages({
    'date.base': 'Please enter a valid date of joining.',
    'any.required': 'Date of joining is required.'
  }),
  
  department_id: Joi.number().integer().required().messages({
    'number.base': 'Department ID must be a valid number.',
    'number.integer': 'Department ID must be a whole number.',
    'any.required': 'Department is required.'
  }),
  
  designation_id: Joi.number().integer().required().messages({
    'number.base': 'Designation ID must be a valid number.',
    'number.integer': 'Designation ID must be a whole number.',
    'any.required': 'Designation is required.'
  }),
  
  reporting_location: Joi.number().integer().required().messages({
    'number.base': 'Reporting location ID must be a valid number.',
    'number.integer': 'Reporting location ID must be a whole number.',
    'any.required': 'Reporting location is required.'
  }),
  
  role_id: Joi.number().integer().required().messages({
    'number.base': 'Role ID must be a valid number.',
    'number.integer': 'Role ID must be a whole number.', 
    'any.required': 'Employee role is required.'
  }),
  
  employment_type: Joi.string().valid('FULL_TIME', 'PART_TIME', 'INTERN').required().messages({
    'any.only': 'Please select a valid employment type. (FULL_TIME, PART_TIME, INTERN)',
    'any.required': 'Employment type is required.'
  }),
  
  work_location_type: Joi.string().valid('ONSITE', 'REMOTE', 'HYBRID').allow('', null).messages({
    'any.only': 'Please select a valid work location type.(ONSITE, REMOTE, HYBRID)'
  }),
  
  probation_period_days: Joi.number().integer().min(0).allow(null).empty('').optional().messages({
    'number.base': 'Probation period must be a valid number.',
    'number.integer': 'Probation period must be a whole number.',
    'number.min': 'Probation period cannot be negative.'
  }),
  
  probation_start_date: Joi.date()
    .allow(null)
    .empty('')
    .default(null)
    .messages({
      'date.base': 'Please enter a valid probation start date.'
    }),

  probation_end_date: Joi.date()
    .allow(null)
    .empty('')
    .default(null)
    .messages({
      'date.base': 'Please enter a valid probation end date.'
    }),
  
  probation_confirmation_status: Joi.string().valid('Pending', 'Confirmed', 'Rejected', 'Extended', 'In_Review').messages({
    'any.only': 'Please select a valid probation confirmation status.'
  }),
  
  confirmation_date: Joi.date().allow(null).messages({
    'date.base': 'Please enter a valid confirmation date.'
  }),
  
  is_probation: Joi.boolean().messages({
    'boolean.base': 'Probation status must be true or false.'
  }),
  
  is_confirmed_employee: Joi.boolean().messages({
    'boolean.base': 'Employee confirmation status must be true or false.'
  }),
  
  recruiter_id: Joi.number().integer().allow(null).messages({
    'number.base': 'Recruiter ID must be a valid number.',
    'number.integer': 'Recruiter ID must be a whole number.'
  }),
  
  verification_status: Joi.string().valid('Pending', 'In_Review', 'Approved', 'Rejected').messages({
    'any.only': 'Please select a valid verification status.'
  }),
  
  holiday_category: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Holiday category must be text only.',
    'string.max': 'Holiday category cannot exceed 100 characters.'
  }),
   
  official_email: Joi.string().email().max(255).allow('', null).messages({
    'string.email': 'Please enter a valid official email address.',
    'string.max': 'Official email address is too long (maximum 255 characters).'
  }),
  
  previous_experience: Joi.number().precision(2).min(0).allow(null).messages({
    'number.base': 'Previous experience must be a valid number.',
    'number.precision': 'Previous experience can have maximum 2 decimal places.',
    'number.min': 'Previous experience cannot be negative.'
  }),
  
  tenure_with_digicomm: Joi.number().precision(2).min(0).allow(null).messages({
    'number.base': 'Tenure with company must be a valid number.',
    'number.precision': 'Tenure can have maximum 2 decimal places.',
    'number.min': 'Tenure cannot be negative.'
  }),
  
  overall_experience: Joi.number().precision(2).min(0).allow(null).messages({
    'number.base': 'Overall experience must be a valid number.',
    'number.precision': 'Overall experience can have maximum 2 decimal places.',
    'number.min': 'Overall experience cannot be negative.'
  }),
  
  salary_structure_id: Joi.number().integer().allow(null).messages({
    'number.base': 'Salary structure ID must be a valid number.',
    'number.integer': 'Salary structure ID must be a whole number.'
  }),
  
  ctc_amount: Joi.number().precision(2).min(0).allow(null).messages({
    'number.base': 'CTC amount must be a valid number.',
    'number.precision': 'CTC amount can have maximum 2 decimal places.',
    'number.min': 'CTC amount cannot be negative.'
  }),
  
  payroll_status: Joi.string().valid('Pending', 'Active', 'Hold').messages({
    'any.only': 'Please select a valid payroll status.'
  }),
  
  pf_number: Joi.string().max(50).allow('', null).messages({
    'string.base': 'PF number must be text only.',
    'string.max': 'PF number cannot exceed 50 characters.'
  }),
  
  esi_number: Joi.string().max(50).allow('', null).messages({
    'string.base': 'ESI number must be text only.',
    'string.max': 'ESI number cannot exceed 50 characters.'
  }),
  
  it_clearance_status: Joi.string().valid('Pending', 'Completed').messages({
    'any.only': 'Please select a valid IT clearance status.'
  }),
  
  finance_clearance_status: Joi.string().valid('Pending', 'Completed').messages({
    'any.only': 'Please select a valid finance clearance status.'
  }),
  
  is_completed: Joi.boolean().messages({
    'boolean.base': 'Completion status must be true or false.'
  }),
  
  is_active: Joi.boolean().messages({
    'boolean.base': 'Active status must be true or false.'
  })
});

// Update schema includes employee_id
const updateEmployeeMasterSchema = employeeMasterSchema.keys({
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.',
    'any.required': 'Employee ID is required for update.'
  })
});

// Nested schemas for add/update
const addEmployeeNestedSchema = Joi.object({
  employee: employeeMasterSchema,
  employment: employeeEmploymentDetailsSchema
});

const updateEmployeeNestedSchema = Joi.object({
  employee: updateEmployeeMasterSchema,
  employment: employeeEmploymentDetailsSchema
}); 

// NEW: Authentication validation schemas
const verifyEmployeeLogin = Joi.object({
  personal_email: Joi.string().email().required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Invalid email format',
    'any.required': 'Email is required',
  }),
  password: Joi.string().required().messages({
    'string.empty': 'Password is required',
    'any.required': 'Password is required',
  }),
});

const requestEmployeeOTP = Joi.object({
  personal_email: Joi.string().email().required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Invalid email format',
    'any.required': 'Email is required',
  }),
});

const verifyEmployeeOTP = Joi.object({
  personal_email: Joi.string().email().required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Invalid email format',
    'any.required': 'Email is required',
  }),
  otp: Joi.number().integer().required().messages({
    'number.base': 'OTP must be a number',
    'any.required': 'OTP is required',
  }),
});

const changeEmployeePassword = Joi.object({
  personal_email: Joi.string().email().required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Invalid email format',
    'any.required': 'Email is required',
  }),
  newPassword: Joi.string().min(6).required().messages({
    'string.empty': 'New password is required',
    'string.min': 'New password must be at least 6 characters long',
    'any.required': 'New password is required',
  }),
  otp: Joi.number().integer().required().messages({
    'number.base': 'OTP must be a number',
    'any.required': 'OTP is required',
  }),
});

module.exports = { 
  employeeMasterSchema,
  employeeEmploymentDetailsSchema,
  addEmployeeNestedSchema,
  updateEmployeeMasterSchema,
  updateEmployeeNestedSchema,
  // NEW: Export authentication schemas
  verifyEmployeeLogin,
  requestEmployeeOTP,
  verifyEmployeeOTP,
  changeEmployeePassword
};




















































































// const Joi = require('joi');
// const Gender = require('../enums/Gender');
// const MaritalStatus = require('../enums/MaritalStatus');

// const employeeMasterSchema = Joi.object({ 
//   employee_mobile_number: Joi.string().pattern(/^[0-9]{10,15}$/).required().messages({
//     'string.base': 'Mobile number must contain only digits.',
//     'string.pattern.base': 'Please enter a valid mobile number with 10-15 digits (e.g., 9876543210).',
//     'string.empty': 'Mobile number cannot be empty.',
//     'any.required': 'Mobile number is required for contact purposes.'
//   }),
  
//   alternate_mobile_number: Joi.string().pattern(/^[0-9]{10,15}$/).allow('', null).messages({
//     'string.base': 'Alternate mobile number must contain only digits.',
//     'string.pattern.base': 'Please enter a valid alternate mobile number with 10-15 digits.'
//   }),
 
//   first_name: Joi.string().max(100).required().messages({
//     'string.base': 'First name must be text only.',
//     'string.empty': 'Please enter the first name.',
//     'any.required': 'First name is required.',
//     'string.max': 'First name cannot exceed 100 characters.'
//   }),

//   middle_name: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Middle name must be text only.',
//     'string.max': 'Middle name cannot exceed 100 characters.'
//   }),

//   last_name: Joi.string().max(100).required().messages({
//     'string.base': 'Last name must be text only.',
//     'string.empty': 'Please enter the last name.',
//     'any.required': 'Last name is required.',
//     'string.max': 'Last name cannot exceed 100 characters.'
//   }),

//   gender: Joi.string().valid(...Object.values(Gender)).required().messages({
//     'any.only': 'Please select a valid gender from the available options.',
//     'any.required': 'Gender selection is required.'
//   }),

//   birth_place: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Birth place must be text only.',
//     'string.max': 'Birth place cannot exceed 100 characters.'
//   }),

// date_of_birth: Joi.string()
//   .pattern(/^(\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})$/) // allows YYYY-MM-DD or DD/MM/YYYY
//   .required()
//   .custom((value, helpers) => {
//     // Replace '/' with '-' so Date.parse can validate both formats
//     const normalized = value.replace(/\//g, '-');

//     // Check if it's a valid date
//     const date = new Date(normalized);
//     if (isNaN(date.getTime())) {
//       return helpers.error('date.base');
//     }

//     return value;
//   })
//   .messages({
//     'string.pattern.base': 'Date of birth must be in YYYY-MM-DD or DD/MM/YYYY format.',
//     'date.base': 'Please enter a valid date of birth in the correct format.',
//     'any.required': 'Date of birth is required.'
//   }),

//   age: Joi.number().integer().min(18).max(65).required().messages({
//     'number.base': 'Age must be a valid number.',
//     'number.integer': 'Age must be a whole number.',
//     'number.min': 'Employee must be at least 18 years old.',
//     'number.max': 'Age cannot exceed 65 years.',
//     'any.required': 'Age is required.'
//   }),

//   blood_group: Joi.string().max(10).allow('', null).messages({
//     'string.base': 'Blood group must be text only (e.g., A+, B-, O+).',
//     'string.max': 'Blood group cannot exceed 10 characters.'
//   }),

//   marital_status: Joi.string().valid(...Object.values(MaritalStatus)).required().messages({
//     'any.only': 'Please select a valid marital status.',
//     'any.required': 'Marital status is required.'
//   }),

//   spouse_name: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Spouse name must be text only.',
//     'string.max': 'Spouse name cannot exceed 100 characters.'
//   }),

//   aadhaar_number: Joi.string().max(20).required().messages({
//     'string.base': 'Aadhaar number must be entered as text.',
//     'string.max': 'Aadhaar number format appears incorrect (maximum 20 characters).',
//     'string.empty': 'Please enter the Aadhaar number.',
//     'any.required': 'Aadhaar number is mandatory.'
//   }),

//   pan_number: Joi.string().max(20).required().messages({
//     'string.base': 'PAN number must be entered as text.',
//     'string.max': 'PAN number format appears incorrect (maximum 20 characters).',
//     'string.empty': 'Please enter the PAN number.',
//     'any.required': 'PAN number is mandatory.'
//   }),

//   personal_email: Joi.string().email().max(255).required().messages({
//     'string.email': 'Please enter a valid email address (e.g., user@example.com).',
//     'string.max': 'Email address is too long (maximum 255 characters).',
//     'string.empty': 'Please enter the personal email address.',
//     'any.required': 'Personal email is required.'
//   }),

//   alternative_email: Joi.string().email().max(255).allow('', null).messages({
//     'string.email': 'Please enter a valid alternative email address.',
//     'string.max': 'Alternative email address is too long (maximum 255 characters).'
//   }),

//   nationality: Joi.string().max(50).required().messages({
//     'string.base': 'Nationality must be text only.',
//     'string.max': 'Nationality cannot exceed 50 characters.',
//     'string.empty': 'Please enter the nationality.',
//     'any.required': 'Nationality is required.'
//   }),
 
//   religion: Joi.string().max(50).allow('', null).messages({
//     'string.base': 'Religion must be text only.',
//     'string.max': 'Religion cannot exceed 50 characters.'
//   }),

//   hobbies: Joi.string().allow('', null).messages({
//     'string.base': 'Hobbies must be entered as text.'
//   }),

//   university_name: Joi.string().allow('', null).messages({
//     'string.base': 'University name must be entered as text.'
//   }),

//   current_full_address: Joi.string().required().messages({
//     'string.base': 'Current address must be entered as text.',
//     'string.empty': 'Please enter the complete current address.',
//     'any.required': 'Current full address is required.'
//   }),

//   current_city: Joi.string().max(100).required().messages({
//     'string.base': 'Current city must be text only.',
//     'string.empty': 'Please enter the current city.',
//     'any.required': 'Current city is required.',
//     'string.max': 'City name cannot exceed 100 characters.'
//   }),

//   current_district: Joi.string().max(100).required().messages({
//     'string.base': 'Current district must be text only.',
//     'string.empty': 'Please enter the current district.',
//     'any.required': 'Current district is required.',
//     'string.max': 'District name cannot exceed 100 characters.'
//   }),

//   current_state: Joi.string().max(100).required().messages({
//     'string.base': 'Current state must be text only.',
//     'string.empty': 'Please enter the current state.',
//     'any.required': 'Current state is required.',
//     'string.max': 'State name cannot exceed 100 characters.'
//   }),

//   current_country: Joi.string().max(100).required().messages({
//     'string.base': 'Current country must be text only.',
//     'string.empty': 'Please enter the current country.',
//     'any.required': 'Current country is required.',
//     'string.max': 'Country name cannot exceed 100 characters.'
//   }),

//   current_pin_code: Joi.string().max(10).required().messages({
//     'string.base': 'Current PIN code must be entered as text.',
//     'string.max': 'PIN code format appears incorrect (maximum 10 characters).',
//     'string.empty': 'Please enter the current PIN code.',
//     'any.required': 'Current PIN code is required.'
//   }),

//   permanent_full_address: Joi.string().required().messages({
//     'string.base': 'Permanent address must be entered as text.',
//     'string.empty': 'Please enter the complete permanent address.',
//     'any.required': 'Permanent full address is required.'
//   }),

//   permanent_city: Joi.string().max(100).required().messages({
//     'string.base': 'Permanent city must be text only.',
//     'string.empty': 'Please enter the permanent city.',
//     'any.required': 'Permanent city is required.',
//     'string.max': 'City name cannot exceed 100 characters.'
//   }),

//   permanent_district: Joi.string().max(100).required().messages({
//     'string.base': 'Permanent district must be text only.',
//     'string.empty': 'Please enter the permanent district.',
//     'any.required': 'Permanent district is required.',
//     'string.max': 'District name cannot exceed 100 characters.'
//   }),

//   permanent_state: Joi.string().max(100).required().messages({
//     'string.base': 'Permanent state must be text only.',
//     'string.empty': 'Please enter the permanent state.',
//     'any.required': 'Permanent state is required.',
//     'string.max': 'State name cannot exceed 100 characters.'
//   }),

//   permanent_country: Joi.string().max(100).required().messages({
//     'string.base': 'Permanent country must be text only.',
//     'string.empty': 'Please enter the permanent country.',
//     'any.required': 'Permanent country is required.',
//     'string.max': 'Country name cannot exceed 100 characters.'
//   }),

//   permanent_pin_code: Joi.string().max(10).required().messages({
//     'string.base': 'Permanent PIN code must be entered as text.',
//     'string.max': 'PIN code format appears incorrect (maximum 10 characters).',
//     'string.empty': 'Please enter the permanent PIN code.',
//     'any.required': 'Permanent PIN code is required.'
//   }),

//   emergency_contact_name1: Joi.string().max(100).required().messages({
//     'string.base': 'Primary emergency contact name must be text only.',
//     'string.empty': 'Please enter the name of the primary emergency contact.',
//     'any.required': 'Primary emergency contact name is required.',
//     'string.max': 'Emergency contact name cannot exceed 100 characters.'
//   }),

//   emergency_contact_relationship1: Joi.string().max(100).required().messages({
//     'string.base': 'Primary emergency contact relationship must be text only.',
//     'string.empty': 'Please specify the relationship with the primary emergency contact.',
//     'any.required': 'Relationship with primary emergency contact is required.',
//     'string.max': 'Relationship description cannot exceed 100 characters.'
//   }),

//   emergency_contact_number1: Joi.string().pattern(/^[0-9]{10,15}$/).required().messages({
//     'string.base': 'Primary emergency contact number must contain only digits.',
//     'string.pattern.base': 'Please enter a valid primary emergency contact number with 10-15 digits.',
//     'string.empty': 'Please enter the primary emergency contact number.',
//     'any.required': 'Primary emergency contact number is required.'
//   }),

//   emergency_contact_name2: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Secondary emergency contact name must be text only.',
//     'string.max': 'Secondary emergency contact name cannot exceed 100 characters.'
//   }),

//   emergency_contact_relationship2: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Secondary emergency contact relationship must be text only.',
//     'string.max': 'Relationship description cannot exceed 100 characters.'
//   }),

//   emergency_contact_number2: Joi.string().pattern(/^[0-9]{10,15}$/).allow('', null).messages({
//     'string.base': 'Secondary emergency contact number must contain only digits.',
//     'string.pattern.base': 'Please enter a valid secondary emergency contact number with 10-15 digits.'
//   }),

//   is_active: Joi.boolean().messages({
//     'boolean.base': 'Active status must be true or false.'
//   })
// });

// const employeeEmploymentDetailsSchema = Joi.object({
//   date_of_joining: Joi.date().required().messages({
//     'date.base': 'Please enter a valid date of joining.',
//     'any.required': 'Date of joining is required.'
//   }),
  
//   department_id: Joi.number().integer().required().messages({
//     'number.base': 'Department ID must be a valid number.',
//     'number.integer': 'Department ID must be a whole number.',
//     'any.required': 'Department is required.'
//   }),
  
//   designation_id: Joi.number().integer().required().messages({
//     'number.base': 'Designation ID must be a valid number.',
//     'number.integer': 'Designation ID must be a whole number.',
//     'any.required': 'Designation is required.'
//   }),
  
//   // reporting_manager_id: Joi.number().integer().required().messages({
//   //   'number.base': 'Reporting manager ID must be a valid number.',
//   //   'number.integer': 'Reporting manager ID must be a whole number.',
//   //   'any.required': 'Reporting manager is required.'
//   // }),
  
//   // reporting_hr_id: Joi.number().integer().required().messages({
//   //   'number.base': 'Reporting HR ID must be a valid number.',
//   //   'number.integer': 'Reporting HR ID must be a whole number.',
//   //   'any.required': 'Reporting HR is required.'
//   // }),
  
//   reporting_location: Joi.number().integer().required().messages({
//     'number.base': 'Reporting location ID must be a valid number.',
//     'number.integer': 'Reporting location ID must be a whole number.',
//     'any.required': 'Reporting location is required.'
//   }),
  
//   role_id: Joi.number().integer().required().messages({
//     'number.base': 'Role ID must be a valid number.',
//     'number.integer': 'Role ID must be a whole number.', 
//     'any.required': 'Employee role is required.'
//   }),
  
//   employment_type: Joi.string().valid('FULL_TIME', 'PART_TIME', 'INTERN').required().messages({
//     'any.only': 'Please select a valid employment type. (FULL_TIME, PART_TIME, INTERN)',
//     'any.required': 'Employment type is required.'
//   }),
  
//   work_location_type: Joi.string().valid('ONSITE', 'REMOTE', 'HYBRID').allow('', null).messages({
//     'any.only': 'Please select a valid work location type.(ONSITE, REMOTE, HYBRID)'
//   }),
  
//   probation_period_days: Joi.number().integer().min(0).allow(null).empty('').optional().messages({
//     'number.base': 'Probation period must be a valid number.',
//     'number.integer': 'Probation period must be a whole number.',
//     'number.min': 'Probation period cannot be negative.'
//   }),
  
//   // probation_start_date: Joi.date().allow(null).messages({
//   //   'date.base': 'Please enter a valid probation start date.'
//   // }),
  
//   // probation_end_date: Joi.date().allow(null).messages({
//   //   'date.base': 'Please enter a valid probation end date.'
//   // }),
//   probation_start_date: Joi.date()
//   .allow(null)
//   .empty('')
//   .default(null)
//   .messages({
//     'date.base': 'Please enter a valid probation start date.'
//   }),

// probation_end_date: Joi.date()
//   .allow(null)
//   .empty('')
//   .default(null)
//   .messages({
//     'date.base': 'Please enter a valid probation end date.'
//   }),

  
//   probation_confirmation_status: Joi.string().valid('Pending', 'Confirmed', 'Rejected', 'Extended', 'In_Review').messages({
//     'any.only': 'Please select a valid probation confirmation status.'
//   }),
  
//   confirmation_date: Joi.date().allow(null).messages({
//     'date.base': 'Please enter a valid confirmation date.'
//   }),
  
//   is_probation: Joi.boolean().messages({
//     'boolean.base': 'Probation status must be true or false.'
//   }),
  
//   is_confirmed_employee: Joi.boolean().messages({
//     'boolean.base': 'Employee confirmation status must be true or false.'
//   }),
  
//   recruiter_id: Joi.number().integer().allow(null).messages({
//     'number.base': 'Recruiter ID must be a valid number.',
//     'number.integer': 'Recruiter ID must be a whole number.'
//   }),
  
//   verification_status: Joi.string().valid('Pending', 'In_Review', 'Approved', 'Rejected').messages({
//     'any.only': 'Please select a valid verification status.'
//   }),
  
//   holiday_category: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Holiday category must be text only.',
//     'string.max': 'Holiday category cannot exceed 100 characters.'
//   }),
   
//   official_email: Joi.string().email().max(255).allow('', null).messages({
//     'string.email': 'Please enter a valid official email address.',
//     'string.max': 'Official email address is too long (maximum 255 characters).'
//   }),
  
//   previous_experience: Joi.number().precision(2).min(0).allow(null).messages({
//     'number.base': 'Previous experience must be a valid number.',
//     'number.precision': 'Previous experience can have maximum 2 decimal places.',
//     'number.min': 'Previous experience cannot be negative.'
//   }),
  
//   tenure_with_digicomm: Joi.number().precision(2).min(0).allow(null).messages({
//     'number.base': 'Tenure with company must be a valid number.',
//     'number.precision': 'Tenure can have maximum 2 decimal places.',
//     'number.min': 'Tenure cannot be negative.'
//   }),
  
//   overall_experience: Joi.number().precision(2).min(0).allow(null).messages({
//     'number.base': 'Overall experience must be a valid number.',
//     'number.precision': 'Overall experience can have maximum 2 decimal places.',
//     'number.min': 'Overall experience cannot be negative.'
//   }),
  
//   salary_structure_id: Joi.number().integer().allow(null).messages({
//     'number.base': 'Salary structure ID must be a valid number.',
//     'number.integer': 'Salary structure ID must be a whole number.'
//   }),
  
//   ctc_amount: Joi.number().precision(2).min(0).allow(null).messages({
//     'number.base': 'CTC amount must be a valid number.',
//     'number.precision': 'CTC amount can have maximum 2 decimal places.',
//     'number.min': 'CTC amount cannot be negative.'
//   }),
  
//   payroll_status: Joi.string().valid('Pending', 'Active', 'Hold').messages({
//     'any.only': 'Please select a valid payroll status.'
//   }),
  
//   pf_number: Joi.string().max(50).allow('', null).messages({
//     'string.base': 'PF number must be text only.',
//     'string.max': 'PF number cannot exceed 50 characters.'
//   }),
  
//   esi_number: Joi.string().max(50).allow('', null).messages({
//     'string.base': 'ESI number must be text only.',
//     'string.max': 'ESI number cannot exceed 50 characters.'
//   }),
  
//   it_clearance_status: Joi.string().valid('Pending', 'Completed').messages({
//     'any.only': 'Please select a valid IT clearance status.'
//   }),
  
//   finance_clearance_status: Joi.string().valid('Pending', 'Completed').messages({
//     'any.only': 'Please select a valid finance clearance status.'
//   }),
  
//   is_completed: Joi.boolean().messages({
//     'boolean.base': 'Completion status must be true or false.'
//   }),
  
//   is_active: Joi.boolean().messages({
//     'boolean.base': 'Active status must be true or false.'
//   })
// });


// const updateEmployeeMasterSchema = employeeMasterSchema.keys({
//   employee_id: Joi.number().integer().required().messages({
//     'number.base': 'Employee ID must be a valid number.',
//     'number.integer': 'Employee ID must be a whole number.',
//     'any.required': 'Employee ID is required for update.'
//   })
// });

// const addEmployeeNestedSchema = Joi.object({
//   employee: employeeMasterSchema,
//   employment: employeeEmploymentDetailsSchema
// });
 

// const updateEmployeeNestedSchema = Joi.object({
//   employee: updateEmployeeMasterSchema,
//   employment: employeeEmploymentDetailsSchema
// }); 

// // module.exports = {
// //   employeeMasterSchema,
// //   employeeEmploymentDetailsSchema,
// //   updateEmployeeMasterSchema
// // };
// module.exports = { 
//   employeeMasterSchema,
//   employeeEmploymentDetailsSchema,
//   addEmployeeNestedSchema,
//   updateEmployeeMasterSchema,
//   updateEmployeeNestedSchema
// };
