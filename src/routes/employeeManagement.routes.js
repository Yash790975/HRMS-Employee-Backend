const express = require('express');
const router = express.Router();
const employeeManagementController = require('../controllers/employeeManagement.controller');
const validate = require('../middlewares/validation.middleware');
const Joi = require('joi');

// Validation schemas
const confirmEmployeeSchema = Joi.object({
  confirmation_date: Joi.date().allow(null).messages({
    'date.base': 'Please enter a valid confirmation date.'
  }),   
  notes: Joi.string().allow('', null).messages({
    'string.base': 'Notes must be text only.'
  })
});

const extendProbationSchema = Joi.object({
  new_probation_end_date: Joi.date().required().messages({
    'date.base': 'Please enter a valid new probation end date.',
    'any.required': 'New probation end date is required.'
  }),
  extended_days: Joi.number().integer().min(1).allow(null).messages({
    'number.base': 'Extended days must be a valid number.',
    'number.integer': 'Extended days must be a whole number.',
    'number.min': 'Extended days must be at least 1.'
  }),
  reason: Joi.string().required().messages({
    'string.base': 'Reason must be text only.',
    'any.required': 'Reason for extension is required.'
  }),
  notes: Joi.string().allow('', null).messages({
    'string.base': 'Notes must be text only.'
  })
});

const rejectEmployeeSchema = Joi.object({
  reason: Joi.string().required().messages({
    'string.base': 'Reason must be text only.',
    'any.required': 'Reason for rejection is required.'
  }),
  termination_date: Joi.date().allow(null).messages({
    'date.base': 'Please enter a valid termination date.'
  }),
  notes: Joi.string().allow('', null).messages({
    'string.base': 'Notes must be text only.'
  })
});

// Get provisional employees (probation period)
router.get('/employee/provisional/all', employeeManagementController.getProvisionalEmployees);

// Get permanent employees (confirmed)
router.get('/employee/permanent/all', employeeManagementController.getPermanentEmployees);

// Confirm employee (move from provisional to permanent)
router.post('/employee/confirm/:employee_id', validate(confirmEmployeeSchema), employeeManagementController.confirmEmployee);

// Extend probation period
router.post('/employee/extend-probation/:employee_id', validate(extendProbationSchema), employeeManagementController.extendProbation);

// Reject employee (terminate during probation)
router.post('/employee/reject/:employee_id', validate(rejectEmployeeSchema), employeeManagementController.rejectEmployee);

// Get employee statistics
router.get('/employee/statistics/all', employeeManagementController.getEmployeeStatistics);

module.exports = router;