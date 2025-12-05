const Joi = require('joi');

const employeePriorExperienceSchema = Joi.object({
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.',
    'any.required': 'Employee ID is required.'
  }),
  
  post_held: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Post held must be text only.',
    'string.max': 'Post held cannot exceed 100 characters.'
  }),
  
  department_function: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Department/Function must be text only.',
    'string.max': 'Department/Function cannot exceed 100 characters.'
  }),
  
  company_name_size: Joi.string().max(255).allow('', null).messages({
    'string.base': 'Company name/size must be text only.',
    'string.max': 'Company name/size cannot exceed 255 characters.'
  }),
  
  city: Joi.string().max(100).allow('', null).messages({
    'string.base': 'City must be text only.',
    'string.max': 'City cannot exceed 100 characters.'
  }),
  
  tenure_years_months: Joi.number().precision(2).min(0).allow(null).messages({
    'number.base': 'Tenure must be a valid number.',
    'number.precision': 'Tenure can have maximum 2 decimal places.',
    'number.min': 'Tenure cannot be negative.' 
  })
});

const updateEmployeePriorExperienceSchema = employeePriorExperienceSchema.keys({
  experience_id: Joi.number().integer().required().messages({
    'number.base': 'Experience ID must be a valid number.',
    'number.integer': 'Experience ID must be a whole number.',
    'any.required': 'Experience ID is required for update.'
  })
});

module.exports = {
  employeePriorExperienceSchema,
  updateEmployeePriorExperienceSchema
};