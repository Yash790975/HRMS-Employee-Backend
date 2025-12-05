const Joi = require('joi');

const employeeBankAccountDetailsSchema = Joi.object({
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.',
    'any.required': 'Employee ID is required.'
  }),
  
  account_holder_name: Joi.string().max(100).required().messages({
    'string.base': 'Account holder name must be text only.',
    'string.empty': 'Please enter the account holder name.',
    'any.required': 'Account holder name is required.',
    'string.max': 'Account holder name cannot exceed 100 characters.'
  }),
  
  registered_mobile_number: Joi.string().pattern(/^[0-9]{10,15}$/).required().messages({
    'string.base': 'Registered mobile number must contain only digits.',
    'string.pattern.base': 'Please enter a valid registered mobile number with 10-15 digits.',
    'string.empty': 'Please enter the registered mobile number.',
    'any.required': 'Registered mobile number is required.'
  }),
  
  account_number: Joi.string().max(50).required().messages({
    'string.base': 'Account number must be text only.',
    'string.empty': 'Please enter the account number.',
    'any.required': 'Account number is required.',
    'string.max': 'Account number cannot exceed 50 characters.'
  }),
  
  ifsc_code: Joi.string().max(20).required().messages({
    'string.base': 'IFSC code must be text only.',
    'string.empty': 'Please enter the IFSC code.',
    'any.required': 'IFSC code is required.',
    'string.max': 'IFSC code cannot exceed 20 characters.'
  }),
  
  bank_name: Joi.string().max(100).required().messages({
    'string.base': 'Bank name must be text only.',
    'string.empty': 'Please enter the bank name.',
    'any.required': 'Bank name is required.',
    'string.max': 'Bank name cannot exceed 100 characters.'
  }),
  
  branch_name: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Branch name must be text only.',
    'string.max': 'Branch name cannot exceed 100 characters.'
  }),
  
  account_type: Joi.string().valid('SAVINGS', 'CURRENT', 'SALARY', 'NRI').required().messages({
    'any.only': 'Please select a valid account type (SAVINGS, CURRENT, SALARY, NRI).',
    'any.required': 'Account type is required.'
  })
});

const updateEmployeeBankAccountDetailsSchema = employeeBankAccountDetailsSchema.keys({
  bank_id: Joi.number().integer().required().messages({
    'number.base': 'Bank ID must be a valid number.',
    'number.integer': 'Bank ID must be a whole number.',
    'any.required': 'Bank ID is required for update.'
  })
});

module.exports = {
  employeeBankAccountDetailsSchema,
  updateEmployeeBankAccountDetailsSchema
};