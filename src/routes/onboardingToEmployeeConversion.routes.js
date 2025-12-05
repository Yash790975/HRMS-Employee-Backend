const express = require('express');
const router = express.Router();
const onboardingToEmployeeConversionController = require('../controllers/onboardingToEmployeeConversion.controller');
const validate = require('../middlewares/validation.middleware');
const Joi = require('joi');
    
// Validation schema for conversion
const conversionSchema = Joi.object({
  onboarding_employee_id: Joi.number().integer().required().messages({
    'number.base': 'Onboarding employee ID must be a valid number.',
    'number.integer': 'Onboarding employee ID must be a whole number.',
    'any.required': 'Onboarding employee ID is required for conversion.'
  }),
  
  employment_details: Joi.object({
    date_of_joining: Joi.date().required().messages({
      'date.base': 'Please enter a valid date of joining.',
      'any.required': 'Date of joining is required.'
    }),
    
    department_id: Joi.number().integer().required().messages({
      'number.base': 'Department ID must be a valid number.',
      'number.integer': 'Department ID must be a whole number.',
      'any.required': 'Department is required.'
    }),
    
    designation_id: Joi.number().integer().required().messages({
      'number.base': 'Designation ID must be a valid number.',
      'number.integer': 'Designation ID must be a whole number.',
      'any.required': 'Designation is required.'
    }),
    
    reporting_manager_id: Joi.number().integer().required().messages({
      'number.base': 'Reporting manager ID must be a valid number.',
      'number.integer': 'Reporting manager ID must be a whole number.',
      'any.required': 'Reporting manager is required.'
    }),
    
    reporting_hr_id: Joi.number().integer().required().messages({
      'number.base': 'Reporting HR ID must be a valid number.',
      'number.integer': 'Reporting HR ID must be a whole number.',
      'any.required': 'Reporting HR is required.'
    }),
    
    reporting_location: Joi.number().integer().required().messages({
      'number.base': 'Reporting location ID must be a valid number.',
      'number.integer': 'Reporting location ID must be a whole number.',
      'any.required': 'Reporting location is required.'
    }),
    
    employee_role: Joi.string().valid('EMPLOYEE', 'MANAGER', 'HR', 'FINANCE', 'IT', 'ADMIN').required().messages({
      'any.only': 'Please select a valid employee role.',
      'any.required': 'Employee role is required.'
    }),
    
    employment_type: Joi.string().valid('FULL_TIME', 'PART_TIME', 'INTERN').required().messages({
      'any.only': 'Please select a valid employment type.',
      'any.required': 'Employment type is required.'
    }),
    
    work_location_type: Joi.string().valid('ONSITE', 'REMOTE', 'HYBRID').allow('', null).messages({
      'any.only': 'Please select a valid work location type.'
    }),
    
    probation_period_days: Joi.number().integer().min(0).allow(null).messages({
      'number.base': 'Probation period must be a valid number.',
      'number.integer': 'Probation period must be a whole number.',
      'number.min': 'Probation period cannot be negative.'
    }),
    
    probation_start_date: Joi.date().allow(null).messages({
      'date.base': 'Please enter a valid probation start date.'
    }),
    
    probation_end_date: Joi.date().allow(null).messages({
      'date.base': 'Please enter a valid probation end date.'
    }),
    
    recruiter_id: Joi.number().integer().allow(null).messages({
      'number.base': 'Recruiter ID must be a valid number.',
      'number.integer': 'Recruiter ID must be a whole number.'
    }),
    
    holiday_category: Joi.string().max(100).allow('', null).messages({
      'string.base': 'Holiday category must be text only.',
      'string.max': 'Holiday category cannot exceed 100 characters.'
    }),
    
    official_email: Joi.string().email().max(255).allow('', null).messages({
      'string.email': 'Please enter a valid official email address.',
      'string.max': 'Official email address is too long (maximum 255 characters).'
    }),
    
    previous_experience: Joi.number().precision(2).min(0).allow(null).messages({
      'number.base': 'Previous experience must be a valid number.',
      'number.precision': 'Previous experience can have maximum 2 decimal places.',
      'number.min': 'Previous experience cannot be negative.'
    }),
    
    tenure_with_digicomm: Joi.number().precision(2).min(0).allow(null).messages({
      'number.base': 'Tenure with company must be a valid number.',
      'number.precision': 'Tenure can have maximum 2 decimal places.',
      'number.min': 'Tenure cannot be negative.'
    }),
    
    overall_experience: Joi.number().precision(2).min(0).allow(null).messages({
      'number.base': 'Overall experience must be a valid number.',
      'number.precision': 'Overall experience can have maximum 2 decimal places.',
      'number.min': 'Overall experience cannot be negative.'
    })
  }).required().messages({
    'any.required': 'Employment details are required for conversion.'
  })
});

// Convert onboarding employee to permanent employee (Admin/HR only)
router.post('/employee/convert-from-onboarding', validate(conversionSchema), onboardingToEmployeeConversionController.convertToEmployee);

// Get all onboarding employees ready for conversion
router.get('/employee/onboarding-for-conversion/all', onboardingToEmployeeConversionController.getOnboardingEmployeesForConversion);

// Rollback employee conversion (if needed)
router.post('/employee/rollback/:employee_id', onboardingToEmployeeConversionController.rollbackEmployee);

module.exports = router;  