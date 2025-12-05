const Joi = require('joi');

const employeeReferencesSchema = Joi.object({
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.',
    'any.required': 'Employee ID is required.'
  }),
  
  reference_name: Joi.string().max(255).allow('', null).messages({
    'string.base': 'Reference name must be text only.',
    'string.max': 'Reference name cannot exceed 255 characters.'
  }),
  
  reference_mobile_number: Joi.string().pattern(/^[0-9]{10,15}$/).allow('', null).messages({
    'string.base': 'Reference mobile number must contain only digits.',
    'string.pattern.base': 'Please enter a valid reference mobile number with 10-15 digits.'
  }),
  
  area: Joi.string().max(255).allow('', null).messages({
    'string.base': 'Area must be text only.',
    'string.max': 'Area cannot exceed 255 characters.'
  }),
  
  organization: Joi.string().max(255).allow('', null).messages({
    'string.base': 'Organization must be text only.',
    'string.max': 'Organization cannot exceed 255 characters.'
  }),
  
  relationship_with_reference: Joi.string().max(255).allow('', null).messages({
    'string.base': 'Relationship with reference must be text only.',
    'string.max': 'Relationship with reference cannot exceed 255 characters.'
  })
});

const updateEmployeeReferencesSchema = employeeReferencesSchema.keys({
  reference_id: Joi.number().integer().required().messages({
    'number.base': 'Reference ID must be a valid number.',
    'number.integer': 'Reference ID must be a whole number.',
    'any.required': 'Reference ID is required for update.'
  })
});

module.exports = {
  employeeReferencesSchema,
  updateEmployeeReferencesSchema
};