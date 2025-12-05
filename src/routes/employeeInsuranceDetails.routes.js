const express = require('express');
const router = express.Router();
const employeeInsuranceDetailsController = require('../controllers/employeeInsuranceDetails.controller');
const validate = require('../middlewares/validation.middleware'); 
const { 
  employeeInsuranceDetailsSchema, 
  updateEmployeeInsuranceDetailsSchema 
} = require('../validations/employeeInsuranceDetails.validation');

// Create employee insurance details (Admin only)
router.post('/employee/insurance-details/add', validate(employeeInsuranceDetailsSchema), employeeInsuranceDetailsController.create);

// Update employee insurance details (Admin only)
router.post('/employee/insurance-details/update', validate(updateEmployeeInsuranceDetailsSchema), employeeInsuranceDetailsController.update);

// Delete employee insurance details (Admin only)
router.delete('/employee/insurance-details/delete/:id', employeeInsuranceDetailsController.remove);

// Get all insurance details
router.get('/employee/insurance-details/all', employeeInsuranceDetailsController.getAll);

// Get insurance details by employee ID
router.get('/employee/insurance-details/employee/:employeeId', employeeInsuranceDetailsController.getByEmployeeId);

// Get insurance details by ID
router.get('/employee/insurance-details/by-id/:id', employeeInsuranceDetailsController.getById);

module.exports = router;