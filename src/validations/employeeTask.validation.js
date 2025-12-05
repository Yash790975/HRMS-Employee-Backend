const Joi = require('joi');

const urlSchema = Joi.string().uri().max(255).allow('', null).messages({
  'string.base': 'Attachment URL must be text.',
  'string.uri': 'Please provide a valid URL for the attachment.',
  'string.max': 'Attachment URL cannot exceed 255 characters.'
});

// Create task schema (Admin only)
const createTaskSchema = Joi.object({
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.',
    'any.required': 'Employee ID is required to assign a task.'
  }),
  assigned_by: Joi.number().integer().required().messages({
    'number.base': 'Admin ID must be a valid number.',
    'number.integer': 'Admin ID must be a whole number.',
    'any.required': 'Admin ID is required.'
  }),
  title: Joi.string().max(255).required().messages({
    'string.base': 'Task title must be text.',
    'string.max': 'Task title cannot exceed 255 characters.',
    'any.required': 'Task title is required.'
  }),
  description: Joi.string().allow('', null).messages({
    'string.base': 'Task description must be text.'
  }),
  priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'URGENT').default('MEDIUM').messages({
    'any.only': 'Priority must be one of: LOW, MEDIUM, HIGH, URGENT.'
  }),
  status: Joi.string().valid('TO_DO', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'BLOCKED').default('TO_DO').messages({
    'any.only': 'Status must be one of: TO_DO, IN_PROGRESS, ON_HOLD, COMPLETED, BLOCKED.'
  }),
  start_date: Joi.date().allow(null).messages({
    'date.base': 'Please enter a valid start date.'
  }),
  due_date: Joi.date().allow(null).messages({
    'date.base': 'Please enter a valid due date.'
  }),
  attachment_url: urlSchema
}).unknown(true);

// Update task schema (Admin - can update all fields)
const updateTaskByAdminSchema = Joi.object({
  task_id: Joi.number().integer().required().messages({
    'number.base': 'Task ID must be a valid number.',
    'number.integer': 'Task ID must be a whole number.',
    'any.required': 'Task ID is required for update.'
  }),
  title: Joi.string().max(255).messages({
    'string.base': 'Task title must be text.',
    'string.max': 'Task title cannot exceed 255 characters.'
  }),
  description: Joi.string().allow('', null).messages({
    'string.base': 'Task description must be text.'
  }),
  priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'URGENT').messages({
    'any.only': 'Priority must be one of: LOW, MEDIUM, HIGH, URGENT.'
  }),
  status: Joi.string().valid('TO_DO', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'BLOCKED').messages({
    'any.only': 'Status must be one of: TO_DO, IN_PROGRESS, ON_HOLD, COMPLETED, BLOCKED.'
  }),
  start_date: Joi.date().allow(null).messages({
    'date.base': 'Please enter a valid start date.'
  }),
  due_date: Joi.date().allow(null).messages({
    'date.base': 'Please enter a valid due date.'
  }),
  attachment_url: urlSchema,
  changed_by_admin_id: Joi.number().integer().required().messages({
    'number.base': 'Admin ID must be a valid number.',
    'any.required': 'Admin ID is required.'
  })
}).unknown(true);

// Update task status schema (Employee - can only update status)
const updateTaskStatusByEmployeeSchema = Joi.object({
  task_id: Joi.number().integer().required().messages({
    'number.base': 'Task ID must be a valid number.',
    'number.integer': 'Task ID must be a whole number.',
    'any.required': 'Task ID is required for update.'
  }),
  status: Joi.string().valid('TO_DO', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'BLOCKED').required().messages({
    'any.only': 'Status must be one of: TO_DO, IN_PROGRESS, ON_HOLD, COMPLETED, BLOCKED.',
    'any.required': 'Status is required.'
  }),
  changed_by_employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'any.required': 'Employee ID is required.'
  })
});

module.exports = {
  createTaskSchema,
  updateTaskByAdminSchema,
  updateTaskStatusByEmployeeSchema,
  urlSchema
};