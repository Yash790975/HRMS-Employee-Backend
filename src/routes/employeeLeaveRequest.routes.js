const express = require('express');
const router = express.Router();
const employeeLeaveRequestController = require('../controllers/employeeLeaveRequest.controller');
const validate = require('../middlewares/validation.middleware');
const upload = require('../middlewares/upload.middleware');
const {
  createLeaveRequestSchema,
  updateLeaveRequestSchema,
  reviewLeaveRequestSchema,
  cancelLeaveRequestSchema
} = require('../validations/employeeLeaveRequest.validation');

const uploadFields = [
  { name: 'attachment', maxCount: 1 }
];

// ==================== EMPLOYEE ROUTES ====================

// Create leave request (Employee)
router.post(
  '/employee/leave/add',
  upload.fields(uploadFields),
  validate(createLeaveRequestSchema),
  employeeLeaveRequestController.createLeaveRequest
);

// Update leave request (Employee - before approval)
router.post(
  '/employee/leave/update',
  upload.fields(uploadFields),
  validate(updateLeaveRequestSchema),
  employeeLeaveRequestController.updateLeaveRequest
);

// Cancel leave request (Employee)
router.post(
  '/employee/leave/cancel',
  validate(cancelLeaveRequestSchema),
  employeeLeaveRequestController.cancelLeaveRequest
);

// Get leave requests by employee ID
router.get(
  '/employee/leave/employee/:employeeId',
  employeeLeaveRequestController.getLeaveRequestsByEmployeeId
);

// ==================== ADMIN ROUTES ====================

// Review leave request - Approve/Reject (Admin)
router.post(
  '/employee/leave/review',
  validate(reviewLeaveRequestSchema),
  employeeLeaveRequestController.reviewLeaveRequest
);

// Delete leave request (Admin)
router.delete(
  '/employee/leave/delete/:id',
  employeeLeaveRequestController.deleteLeaveRequest
);

// Get all leave requests (Admin)
router.get(
  '/employee/leave/all',
  employeeLeaveRequestController.getAllLeaveRequests
);

// Get leave request by ID
router.get(
  '/employee/leave/by-id/:id',
  employeeLeaveRequestController.getLeaveRequestById
);

// ==================== COMMON ROUTES ====================

router.post(
  '/employee/leave/type/add',
  employeeLeaveRequestController.createLeaveType
);

router.post(
  '/employee/leave/type/update',
  employeeLeaveRequestController.updateLeaveType
);

// Get all leave types
router.get(
  '/employee/leave/types',
  employeeLeaveRequestController.getAllLeaveTypes
);

module.exports = router;