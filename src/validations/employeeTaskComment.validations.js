const Joi = require('joi');

// Add comment schema
const addCommentSchema = Joi.object({
  task_id: Joi.number().integer().required().messages({
    'number.base': 'Task ID must be a valid number.',
    'number.integer': 'Task ID must be a whole number.',
    'any.required': 'Task ID is required.'
  }),
  comment: Joi.string().required().messages({
    'string.base': 'Comment must be text.',
    'any.required': 'Comment is required.'
  }),
  commented_by_employee_id: Joi.number().integer().allow(null).messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.'
  }),
  commented_by_admin_id: Joi.number().integer().allow(null).messages({
    'number.base': 'Admin ID must be a valid number.',
    'number.integer': 'Admin ID must be a whole number.'
  })
}).custom((value, helpers) => {
  // Either employee_id or admin_id must be provided, but not both
  const hasEmployee = value.commented_by_employee_id != null;
  const hasAdmin = value.commented_by_admin_id != null;
  
  if (!hasEmployee && !hasAdmin) {
    return helpers.error('any.custom', { 
      message: 'Either employee_id or admin_id must be provided.' 
    });
  }
  
  if (hasEmployee && hasAdmin) {
    return helpers.error('any.custom', { 
      message: 'Only one of employee_id or admin_id should be provided, not both.' 
    });
  }
  
  return value;
});

module.exports = {
  addCommentSchema
};