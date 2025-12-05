const Joi = require('joi');

const employeeInsuranceDetailsSchema = Joi.object({
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.',
    'any.required': 'Employee ID is required.'
  }),
  
  self_name: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Self name must be text only.',
    'string.max': 'Self name cannot exceed 100 characters.'
  }),
            
  self_dob: Joi.date().allow('', null).messages({ 
    'date.base': 'Please enter a valid date for self date of birth.'
  }),
  
  self_age: Joi.number().integer().min(0).max(120).allow(null).messages({
    'number.base': 'Self age must be a valid number.',
    'number.integer': 'Self age must be a whole number.',
    'number.min': 'Age cannot be negative.',
    'number.max': 'Age cannot exceed 120 years.'
  }),
  
  self_gender: Joi.string().valid('M', 'F').allow(null).messages({
    'any.only': 'Please select a valid gender (M or F).'
  }),
  
  marital_status: Joi.string().valid('SINGLE', 'MARRIED').allow(null).messages({
    'any.only': 'Please select a valid marital status (SINGLE or MARRIED).'
  })
});

const updateEmployeeInsuranceDetailsSchema = employeeInsuranceDetailsSchema.keys({
  insurance_id: Joi.number().integer().required().messages({
    'number.base': 'Insurance ID must be a valid number.',
    'number.integer': 'Insurance ID must be a whole number.',
    'any.required': 'Insurance ID is required for update.'
  })
});

module.exports = {
  employeeInsuranceDetailsSchema,
  updateEmployeeInsuranceDetailsSchema
};