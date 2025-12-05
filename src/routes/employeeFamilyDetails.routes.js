const express = require('express');
const router = express.Router();
const employeeFamilyDetailsController = require('../controllers/employeeFamilyDetails.controller');
const validate = require('../middlewares/validation.middleware');
const { 
  employeeFamilyDetailsSchema, 
  updateEmployeeFamilyDetailsSchema  
} = require('../validations/employeeFamilyDetails.validation');

// Create employee family details (Admin only)
router.post('/employee/family-details/add', validate(employeeFamilyDetailsSchema), employeeFamilyDetailsController.create);

// Update employee family details (Admin only)
router.post('/employee/family-details/update', validate(updateEmployeeFamilyDetailsSchema), employeeFamilyDetailsController.update);

// Delete employee family details (Admin only)
router.delete('/employee/family-details/delete/:id', employeeFamilyDetailsController.remove);

// Get all family details
router.get('/employee/family-details/all', employeeFamilyDetailsController.getAll);

// Get family details by employee ID
router.get('/employee/family-details/employee/:employeeId', employeeFamilyDetailsController.getByEmployeeId);

// Get family details by ID
router.get('/employee/family-details/by-id/:id', employeeFamilyDetailsController.getById);
module.exports = router;