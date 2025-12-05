const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/department.controller'); 
const validate = require('../middlewares/validation.middleware');
const { departmentSchema, updateDepartmentSchema } = require('../validations/department.validation');

// Create a new department (Admin only)
router.post('/employee/department/add', validate(departmentSchema), departmentController.create);

// Update an existing department (Admin only)
router.post('/employee/department/update', validate(updateDepartmentSchema), departmentController.update);

// Delete a department (Admin only)
router.delete('/employee/department/delete/:id', departmentController.remove);

// Get department by ID
router.get('/employee/department/:id', departmentController.getById);

// Get all departments
router.get('/employee/departments', departmentController.getAll);

module.exports = router;