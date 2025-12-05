const express = require('express');
const router = express.Router();
const employeeStatusHistoryController = require('../controllers/employeeStatusHistory.controller');
const validate = require('../middlewares/validation.middleware');
const { 
  employeeStatusHistorySchema, 
  updateEmployeeStatusHistorySchema 
} = require('../validations/employeeStatusHistory.validation');

// Create employee status history (Admin only)
router.post('/employee/status-history/add', validate(employeeStatusHistorySchema), employeeStatusHistoryController.create);
 
// Update employee status history (Admin only)
router.post('/employee/status-history/update', validate(updateEmployeeStatusHistorySchema), employeeStatusHistoryController.update);

// Delete employee status history (Admin only) 
router.delete('/employee/status-history/delete/:id', employeeStatusHistoryController.remove);

// Get all status history records
router.get('/employee/status-history/all', employeeStatusHistoryController.getAll);

// Get status history by employment ID
router.get('/employee/status-history/employment/:employmentId', employeeStatusHistoryController.getByEmploymentId);

// Get status history by ID
router.get('/employee/status-history/:id', employeeStatusHistoryController.getById);

module.exports = router;