const Joi = require('joi');

const employeeChildrenDetailsSchema = Joi.object({
  employee_id: Joi.number().integer().optional().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.'
  }), 
  
  // child_number: Joi.number().integer().min(1).optional().messages({
  child_number: Joi.number().integer().min(0).allow(null).optional().messages({
    'number.base': 'Child number must be a valid number.',
    'number.integer': 'Child number must be a whole number.',
    'number.min': 'Child number must be at least 1.'
  }),
   
  child_name: Joi.string().max(100).allow('', null).optional().messages({ 
    'string.base': 'Child name must be text only.',
    'string.max': 'Child name cannot exceed 100 characters.'    
  }),
  
  // child_dob: Joi.date().allow(null).optional().messages({
  child_dob: Joi.date().allow(null).empty('').default(null).messages({
    'date.base': 'Please enter a valid date for child\'s date of birth.'
  }),
  
  child_age: Joi.number().integer().min(0).max(25).allow(null).optional().messages({
    'number.base': 'Child age must be a valid number.',
    'number.integer': 'Child age must be a whole number.',
    'number.min': 'Child age cannot be negative.',
    'number.max': 'Child age cannot exceed 25 years.'
  }),
  
  // child_gender: Joi.string().valid('M', 'F').allow(null).optional().messages({
  //   'any.only': 'Please select a valid gender (M or F) for the child.'
  // })
  child_gender: Joi.string()
  .allow('', null)   // allow empty string or null
  .optional()
  .messages({
    'string.base': 'Child gender must be a string.'
  })
  
});

const updateEmployeeChildrenDetailsSchema = employeeChildrenDetailsSchema.keys({
  child_id: Joi.number().integer().optional().messages({
    'number.base': 'Child ID must be a valid number.',
    'number.integer': 'Child ID must be a whole number.'
  })
});

module.exports = {
  employeeChildrenDetailsSchema,
  updateEmployeeChildrenDetailsSchema
};






















































// const Joi = require('joi');

// const employeeChildrenDetailsSchema = Joi.object({
//   employee_id: Joi.number().integer().required().messages({
//     'number.base': 'Employee ID must be a valid number.',
//     'number.integer': 'Employee ID must be a whole number.',
//     'any.required': 'Employee ID is required.'
//   }),
  
//   child_number: Joi.number().integer().min(1).required().messages({
//     'number.base': 'Child number must be a valid number.',
//     'number.integer': 'Child number must be a whole number.',
//     'number.min': 'Child number must be at least 1.',
//     'any.required': 'Child number is required.'
//   }),
  
//   child_name: Joi.string().max(100).allow('', null).messages({ 
//     'string.base': 'Child name must be text only.',
//     'string.max': 'Child name cannot exceed 100 characters.'    
//   }),
  
//   child_dob: Joi.date().allow(null).messages({
//     'date.base': 'Please enter a valid date for child\'s date of birth.'
//   }),
  
//   child_age: Joi.number().integer().min(0).max(25).allow(null).messages({
//     'number.base': 'Child age must be a valid number.',
//     'number.integer': 'Child age must be a whole number.',
//     'number.min': 'Child age cannot be negative.',
//     'number.max': 'Child age cannot exceed 25 years.'
//   }),
  
//   child_gender: Joi.string().valid('M', 'F').allow(null).messages({
//     'any.only': 'Please select a valid gender (M or F) for the child.'
//   })
// });

// const updateEmployeeChildrenDetailsSchema = employeeChildrenDetailsSchema.keys({
//   child_id: Joi.number().integer().required().messages({
//     'number.base': 'Child ID must be a valid number.',
//     'number.integer': 'Child ID must be a whole number.',
//     'any.required': 'Child ID is required for update.'
//   })
// });

// module.exports = {
//   employeeChildrenDetailsSchema,
//   updateEmployeeChildrenDetailsSchema
// };