const Joi = require('joi');

const urlSchema = Joi.string().uri().max(255).allow('', null).messages({
  'string.base': 'Attachment URL must be text.',
  'string.uri': 'Please provide a valid URL for the attachment.',
  'string.max': 'Attachment URL cannot exceed 255 characters.'
});

// Create leave request schema (Employee)
const createLeaveRequestSchema = Joi.object({
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.',
    'any.required': 'Employee ID is required.'
  }),
  leave_type_id: Joi.number().integer().required().messages({
    'number.base': 'Leave type ID must be a valid number.',
    'number.integer': 'Leave type ID must be a whole number.',
    'any.required': 'Leave type is required.'
  }),
  start_date: Joi.date().required().messages({
    'date.base': 'Please enter a valid start date.',
    'any.required': 'Start date is required.'
  }),
  end_date: Joi.date().min(Joi.ref('start_date')).required().messages({
    'date.base': 'Please enter a valid end date.',
    'date.min': 'End date must be equal to or after start date.',
    'any.required': 'End date is required.'
  }),
  total_days: Joi.number().positive().precision(2).required().messages({
    'number.base': 'Total days must be a valid number.',
    'number.positive': 'Total days must be greater than 0.',
    'any.required': 'Total days is required.'
  }),
  reason: Joi.string().allow('', null).messages({
    'string.base': 'Reason must be text.'
  }),
  attachment_url: urlSchema
}).unknown(true);

// Update leave request schema (Employee - before approval)
const updateLeaveRequestSchema = Joi.object({
  leave_id: Joi.number().integer().required().messages({
    'number.base': 'Leave ID must be a valid number.',
    'number.integer': 'Leave ID must be a whole number.',
    'any.required': 'Leave ID is required for update.'
  }),
  leave_type_id: Joi.number().integer().messages({
    'number.base': 'Leave type ID must be a valid number.',
    'number.integer': 'Leave type ID must be a whole number.'
  }),
  start_date: Joi.date().messages({
    'date.base': 'Please enter a valid start date.'
  }),
  end_date: Joi.date().messages({
    'date.base': 'Please enter a valid end date.'
  }),
  total_days: Joi.number().positive().precision(2).messages({
    'number.base': 'Total days must be a valid number.',
    'number.positive': 'Total days must be greater than 0.'
  }),
  reason: Joi.string().allow('', null).messages({
    'string.base': 'Reason must be text.'
  }),
  attachment_url: urlSchema
}).unknown(true);

// Approve/Reject leave request schema (Admin)
const reviewLeaveRequestSchema = Joi.object({
  leave_id: Joi.number().integer().required().messages({
    'number.base': 'Leave ID must be a valid number.',
    'number.integer': 'Leave ID must be a whole number.',
    'any.required': 'Leave ID is required.'
  }),
  status: Joi.string().valid('APPROVED', 'REJECTED').required().messages({
    'any.only': 'Status must be either APPROVED or REJECTED.',
    'any.required': 'Status is required.'
  }),
  leave_approval_status: Joi.string().required().messages({
    'string.base': 'Approval reason must be text.',
    'any.required': 'Approval reason is required.'
  }),
  approved_by: Joi.number().integer().required().messages({
    'number.base': 'Admin ID must be a valid number.',
    'any.required': 'Admin ID is required.'
  })
});

// Cancel leave request schema (Employee)
const cancelLeaveRequestSchema = Joi.object({
  leave_id: Joi.number().integer().required().messages({
    'number.base': 'Leave ID must be a valid number.',
    'number.integer': 'Leave ID must be a whole number.',
    'any.required': 'Leave ID is required.'
  }),
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'any.required': 'Employee ID is required.'
  })
});

module.exports = {
  createLeaveRequestSchema,
  updateLeaveRequestSchema,
  reviewLeaveRequestSchema,
  cancelLeaveRequestSchema,
  urlSchema
};