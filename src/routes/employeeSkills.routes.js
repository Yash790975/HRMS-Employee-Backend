const express = require('express');
const router = express.Router(); 
const employeeSkillsController = require('../controllers/employeeSkills.controller');
const validate = require('../middlewares/validation.middleware');
const {  
  employeeSkillsSchema, 
  updateEmployeeSkillsSchema 
} = require('../validations/employeeSkills.validation');

// Create employee skills (Admin only)   
router.post('/employee/skills/add', validate(employeeSkillsSchema), employeeSkillsController.create);

// Update employee skills (Admin only)
router.post('/employee/skills/update', validate(updateEmployeeSkillsSchema), employeeSkillsController.update);

// Delete employee skills (Admin only)
router.delete('/employee/skills/delete/:id', employeeSkillsController.remove);

// Get all employee skills
router.get('/employee/skills/all', employeeSkillsController.getAll);


// Get skills by employee ID
router.get('/employee/skills/employee/:employeeId', employeeSkillsController.getByEmployeeId);


// Get skills by ID
router.get('/employee/skills/by-id/:id', employeeSkillsController.getById);




module.exports = router;