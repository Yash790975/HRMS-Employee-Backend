const Joi = require('joi');

const employeePassportDetailsSchema = Joi.object({
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.',
    'any.required': 'Employee ID is required.'
  }),

  passport_number: Joi.string().max(20).allow('', null).messages({
    'string.base': 'Passport number must be text only.',
    'string.max': 'Passport number cannot exceed 20 characters.'
  }), 

  place_of_issue: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Place of issue must be text only.',
    'string.max': 'Place of issue cannot exceed 100 characters.'
  }),

  date_of_issue: Joi.date().allow('', null).messages({
    'date.base': 'Please enter a valid date of issue.'
  }),

  date_of_expiry: Joi.date().allow('', null).messages({
    'date.base': 'Please enter a valid date of expiry.'
  })
});

const updateEmployeePassportDetailsSchema = employeePassportDetailsSchema.keys({
  passport_id: Joi.number().integer().required().messages({
    'number.base': 'Passport ID must be a valid number.',
    'number.integer': 'Passport ID must be a whole number.',
    'any.required': 'Passport ID is required for update.'
  })
});

module.exports = {
  employeePassportDetailsSchema,
  updateEmployeePassportDetailsSchema
};


























































// const Joi = require('joi');

// const employeePassportDetailsSchema = Joi.object({
//   employee_id: Joi.number().integer().required().messages({
//     'number.base': 'Employee ID must be a valid number.',
//     'number.integer': 'Employee ID must be a whole number.',
//     'any.required': 'Employee ID is required.'
//   }),
  
//   // passport_number: Joi.string().max(20).required().messages({
//   passport_number: Joi.string().max(20).messages({ 
//     'string.base': 'Passport number must be text only.', 
//     'string.empty': 'Please enter the passport number.',
//     'any.required': 'Passport number is required.',
//     'string.max': 'Passport number cannot exceed 20 characters.'
//   }),
  
//   place_of_issue: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Place of issue must be text only.',
//     'string.max': 'Place of issue cannot exceed 100 characters.'
//   }),
  
//   date_of_issue: Joi.date().allow(null).messages({
//     'date.base': 'Please enter a valid date of issue.'
//   }),
  
//   date_of_expiry: Joi.date().allow(null).messages({
//     'date.base': 'Please enter a valid date of expiry.'
//   })
// });

// const updateEmployeePassportDetailsSchema = employeePassportDetailsSchema.keys({
//   passport_id: Joi.number().integer().required().messages({
//     'number.base': 'Passport ID must be a valid number.', 
//     'number.integer': 'Passport ID must be a whole number.',
//     'any.required': 'Passport ID is required for update.'
//   })
// });

// module.exports = {
//   employeePassportDetailsSchema,
//   updateEmployeePassportDetailsSchema
// };  