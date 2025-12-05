const express = require('express');
const router = express.Router();
const employeeChildrenDetailsController = require('../controllers/employeeChildrenDetails.controller');
const validate = require('../middlewares/validation.middleware');
const { 
  employeeChildrenDetailsSchema, 
  updateEmployeeChildrenDetailsSchema 
} = require('../validations/employeeChildrenDetails.validation');

// Create employee children details (Admin only)
router.post('/employee/children-details/add', validate(employeeChildrenDetailsSchema), employeeChildrenDetailsController.create);

// Update employee children details (Admin only)
router.post('/employee/children-details/update', validate(updateEmployeeChildrenDetailsSchema), employeeChildrenDetailsController.update);

// Delete employee children details (Admin only)
router.delete('/employee/children-details/delete/:id', employeeChildrenDetailsController.remove);

// Get all children details
router.get('/employee/children-details/all', employeeChildrenDetailsController.getAll);

// Get children details by employee ID
router.get('/employee/children-details/employee/:employeeId', employeeChildrenDetailsController.getByEmployeeId);

// Get children details by ID
router.get('/employee/children-details/by-id/:id', employeeChildrenDetailsController.getById);

module.exports = router;