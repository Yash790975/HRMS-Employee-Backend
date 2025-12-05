const Joi = require('joi');

const employeeStatusHistorySchema = Joi.object({
  employment_detail_id: Joi.number().integer().required().messages({
    'number.base': 'Employment detail ID must be a valid number.',
    'number.integer': 'Employment detail ID must be a whole number.',
    'any.required': 'Employment detail ID is required.'
  }),
  
  status: Joi.string().valid('On_Progress', 'Active', 'On_Notice', 'Resigned', 'Terminated', 'Retired').required().messages({
    'any.only': 'Please select a valid status.',
    'any.required': 'Status is required.'
  }), 
  
  change_date: Joi.date().required().messages({
    'date.base': 'Please enter a valid change date.',
    'any.required': 'Change date is required.'
  }),
  
  reason: Joi.string().max(255).allow('', null).messages({
    'string.base': 'Reason must be text only.',
    'string.max': 'Reason cannot exceed 255 characters.'
  }),
  
  updated_by: Joi.number().integer().allow(null).messages({
    'number.base': 'Updated by must be a valid employee ID.',
    'number.integer': 'Updated by must be a whole number.'
  })
});

const updateEmployeeStatusHistorySchema = employeeStatusHistorySchema.keys({
  id: Joi.number().integer().required().messages({
    'number.base': 'Status history ID must be a valid number.',
    'number.integer': 'Status history ID must be a whole number.',
    'any.required': 'Status history ID is required for update.'
  })
});

module.exports = {
  employeeStatusHistorySchema,
  updateEmployeeStatusHistorySchema
};