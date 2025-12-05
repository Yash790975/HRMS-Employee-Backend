const express = require('express');
const router = express.Router();
const employeePriorExperienceController = require('../controllers/employeePriorExperience.controller');
const validate = require('../middlewares/validation.middleware');
const { 
  employeePriorExperienceSchema, 
  updateEmployeePriorExperienceSchema   
} = require('../validations/employeePriorExperience.validation');

// Create employee prior experience (Admin only)
router.post('/employee/prior-experience/add', validate(employeePriorExperienceSchema), employeePriorExperienceController.create);

// Update employee prior experience (Admin only)
router.post('/employee/prior-experience/update', validate(updateEmployeePriorExperienceSchema), employeePriorExperienceController.update);

// Delete employee prior experience (Admin only)
router.delete('/employee/prior-experience/delete/:id', employeePriorExperienceController.remove);

// Get all prior experience records
router.get('/employee/prior-experience/all', employeePriorExperienceController.getAll); 

// Get prior experience by ID
router.get('/employee/prior-experience/by-id/:id', employeePriorExperienceController.getById);

// Get prior experience by employee ID
router.get('/employee/prior-experience/employee/:employeeId', employeePriorExperienceController.getByEmployeeId);




module.exports = router;