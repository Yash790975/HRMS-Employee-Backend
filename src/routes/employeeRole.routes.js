const express = require('express');
const router = express.Router();
const employeeRoleController = require('../controllers/employeeRole.controller');
const validate = require('../middlewares/validation.middleware');
const Joi = require('joi');

const employeeRoleSchema = Joi.object({
  role_name: Joi.string().max(250).required().messages({
    'string.base': 'Role name must be text only.',
    'string.empty': 'Please enter the role name.',
    'any.required': 'Role name is required.',
    'string.max': 'Role name cannot exceed 250 characters.'
  }) 
});

const updateEmployeeRoleSchema = employeeRoleSchema.keys({
  role_id: Joi.number().integer().required().messages({
    'number.base': 'Role ID must be a valid number.',
    'number.integer': 'Role ID must be a whole number.',
    'any.required': 'Role ID is required for update.'
  })
});

// Create a new employee role (Admin only)
router.post('/employee/role/add', validate(employeeRoleSchema), employeeRoleController.create);

// Update an existing employee role (Admin only)
router.post('/employee/role/update', validate(updateEmployeeRoleSchema), employeeRoleController.update);

// Delete an employee role (Admin only)
router.delete('/employee/role/delete/:id', employeeRoleController.remove);

// Get employee role by ID
router.get('/employee/role/:id', employeeRoleController.getById);

// Get all employee roles
router.get('/employee/roles/all', employeeRoleController.getAll);

module.exports = router;