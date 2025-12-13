const express = require('express');
const router = express.Router();
const employeeMasterController = require('../controllers/employeeMaster.controller');
const validate = require('../middlewares/validation.middleware');

const {
  addEmployeeNestedSchema,
  updateEmployeeNestedSchema,
  // NEW: Import authentication validation schemas
  verifyEmployeeLogin,
  requestEmployeeOTP,
  verifyEmployeeOTP,
  changeEmployeePassword
} = require('../validations/employeeMaster.validation'); 

// ===================================================================
// EXISTING EMPLOYEE MANAGEMENT ROUTES
// ===================================================================

// Create employee (nested payload: { employee, employment })
router.post('/employee/add', validate(addEmployeeNestedSchema), employeeMasterController.create);

// Update employee (nested payload: { employee, employment })
router.post('/employee/update', validate(updateEmployeeNestedSchema), employeeMasterController.update);

// Delete employee
router.delete('/employee/delete/:id', employeeMasterController.remove); 

// Get employee by ID
router.get('/employee/:id', employeeMasterController.getById);

// Get all employees
router.get('/employees', employeeMasterController.getAll);

// Get by code
router.get('/employee/code/:code', employeeMasterController.getByCode);

// Get by mobile
router.get('/employee/mobile/:mobileNumber', employeeMasterController.getByMobileNumber);

// Activate employee - Only sets is_active and updates status
router.patch('/employee/activate/:id', employeeMasterController.activate);

// Deactivate employee
router.patch('/employee/deactivate/:id', employeeMasterController.deactivate);

// Confirm probation - Only updates probation-related fields
router.patch('/employee/confirm-probation/:id', employeeMasterController.confirmProbation);

// ===================================================================
// NEW: EMPLOYEE AUTHENTICATION ROUTES
// ===================================================================

// Employee login
router.post('/employee/login', validate(verifyEmployeeLogin), employeeMasterController.verifyLogin);

// Request OTP for password reset
router.post('/employee/request-otp', validate(requestEmployeeOTP), employeeMasterController.requestOTP);

// Verify OTP
router.post('/employee/verify-otp', validate(verifyEmployeeOTP), employeeMasterController.verifyOTP);

// Change password
router.post('/employee/change-password', validate(changeEmployeePassword), employeeMasterController.changePassword);

module.exports = router; 












































































// const express = require('express');
// const router = express.Router();
// const employeeMasterController = require('../controllers/employeeMaster.controller');
// const validate = require('../middlewares/validation.middleware');

// const {
//   addEmployeeNestedSchema,
//   updateEmployeeNestedSchema
// } = require('../validations/employeeMaster.validation'); 

// // Create employee (nested payload: { employee, employment })
// router.post('/employee/add', validate(addEmployeeNestedSchema), employeeMasterController.create);

// // Update employee (nested payload: { employee, employment })
// router.post('/employee/update', validate(updateEmployeeNestedSchema), employeeMasterController.update);

// // Delete employee
// router.delete('/employee/delete/:id', employeeMasterController.remove);

// // Get employee by ID
// router.get('/employee/:id', employeeMasterController.getById);

// // Get all employees
// router.get('/employees', employeeMasterController.getAll);

// // Get by code
// router.get('/employee/code/:code', employeeMasterController.getByCode);

// // Get by mobile
// router.get('/employee/mobile/:mobileNumber', employeeMasterController.getByMobileNumber);

// // Deactivate / Activate
// // router.patch('/employee/deactivate/:id', employeeMasterController.deactivate);
// // router.patch('/employee/activate/:id', employeeMasterController.activate);

// // ✅ Activate employee - Only sets is_active and updates status
// router.patch('/employee/activate/:id', employeeMasterController.activate);

// // Deactivate employee
// router.patch('/employee/deactivate/:id', employeeMasterController.deactivate);

// // ✅ Confirm probation - Only updates probation-related fields
// router.patch('/employee/confirm-probation/:id', employeeMasterController.confirmProbation);


// module.exports = router;
