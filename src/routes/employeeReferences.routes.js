const express = require('express');
const router = express.Router();
const employeeReferencesController = require('../controllers/employeeReferences.controller');
const validate = require('../middlewares/validation.middleware');
const { 
  employeeReferencesSchema, 
  updateEmployeeReferencesSchema 
} = require('../validations/employeeReferences.validation');

// Create employee reference (Admin only)
router.post('/employee/references/add', validate(employeeReferencesSchema), employeeReferencesController.create);

// Update employee reference (Admin only)
router.post('/employee/references/update', validate(updateEmployeeReferencesSchema), employeeReferencesController.update);

// Delete employee reference (Admin only)
router.delete('/employee/references/delete/:id', employeeReferencesController.remove);

// Get all employee references
router.get('/employee/references/all', employeeReferencesController.getAll);

// Get references by employee ID
router.get('/employee/references/employee/:employeeId', employeeReferencesController.getByEmployeeId);

// Get reference by ID
router.get('/employee/references/by-id/:id', employeeReferencesController.getById);

module.exports = router;