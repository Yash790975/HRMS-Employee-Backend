const Joi = require('joi');

const departmentSchema = Joi.object({ 
  name: Joi.string().max(255).required().messages({
    'string.base': 'Department name must be text only.',
    'string.empty': 'Please enter the department name.',
    'any.required': 'Department name is required.',
    'string.max': 'Department name cannot exceed 255 characters.'
  })
});

const updateDepartmentSchema = departmentSchema.keys({
  id: Joi.number().integer().required().messages({
    'number.base': 'Department ID must be a valid number.',
    'number.integer': 'Department ID must be a whole number.',
    'any.required': 'Department ID is required for update.'
  })
});

module.exports = {
  departmentSchema,
  updateDepartmentSchema
};