const express = require('express');
const router = express.Router();
const employeeTaskController = require('../controllers/employeeTask.controller');
const validate = require('../middlewares/validation.middleware');
const upload = require('../middlewares/upload.middleware');
const {
  createTaskSchema,
  updateTaskByAdminSchema, 
  updateTaskStatusByEmployeeSchema
} = require('../validations/employeeTask.validation');

const uploadFields = [
  { name: 'attachment', maxCount: 1 }
];
 
// ==================== ADMIN ROUTES ====================

// Create task (Admin only)
router.post(
  '/employee/task/add',
  upload.fields(uploadFields),
  validate(createTaskSchema),
  employeeTaskController.createTask
);

// Update task (Admin only - can update all fields)
router.post(
  '/employee/task/update',
  upload.fields(uploadFields),
  validate(updateTaskByAdminSchema),
  employeeTaskController.updateTaskByAdmin
);

// Delete task (Admin only)
router.delete(
  '/employee/task/delete/:id',
  employeeTaskController.deleteTask
);

// Get all tasks (Admin)
router.get(
  '/employee/task/all',
  employeeTaskController.getAllTasks
);

// Get task by ID
router.get(
  '/employee/task/by-id/:id',
  employeeTaskController.getTaskById
);

// Get task history
router.get(
  '/employee/task/history/:id',
  employeeTaskController.getTaskHistory
);

// ==================== EMPLOYEE ROUTES ====================

// Update task status (Employee only - can only update status)
router.post(
  '/employee/task/update-status',
  validate(updateTaskStatusByEmployeeSchema),
  employeeTaskController.updateTaskStatusByEmployee
);

// Get tasks by employee ID
router.get(
  '/employee/task/employee/:employeeId',
  employeeTaskController.getTasksByEmployeeId
);

module.exports = router;