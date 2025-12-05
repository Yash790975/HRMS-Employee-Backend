const express = require('express');
const router = express.Router();
const employeeTaskCommentController = require('../controllers/employeeTaskComment.controller');
const validate = require('../middlewares/validation.middleware');
const { addCommentSchema } = require('../validations/employeeTaskComment.validations');

// Add comment to task (Both Admin and Employee)
router.post(
  '/employee/task/comment/add',
  validate(addCommentSchema),
  employeeTaskCommentController.addComment
);

// Get all comments for a task
router.get(
  '/employee/task/comment/task/:taskId',
  employeeTaskCommentController.getCommentsByTaskId
);

// Get comment by ID
router.get(
  '/employee/task/comment/by-id/:id',
  employeeTaskCommentController.getCommentById
);

// Delete comment (Admin only)
router.delete(
  '/employee/task/comment/delete/:id',
  employeeTaskCommentController.deleteComment
);

module.exports = router;