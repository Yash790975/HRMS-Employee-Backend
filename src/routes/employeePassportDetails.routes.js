const express = require('express');
const router = express.Router();
const employeePassportDetailsController = require('../controllers/employeePassportDetails.controller');
const validate = require('../middlewares/validation.middleware');
const {  
  employeePassportDetailsSchema, 
  updateEmployeePassportDetailsSchema  
} = require('../validations/employeePassportDetails.validation');

// Create employee passport details (Admin only) 
router.post('/employee/passport-details/add', validate(employeePassportDetailsSchema), employeePassportDetailsController.create);

// Update employee passport details (Admin only)
router.post('/employee/passport-details/update', validate(updateEmployeePassportDetailsSchema), employeePassportDetailsController.update);
 
// Delete employee passport details (Admin only)
router.delete('/employee/passport-details/delete/:id', employeePassportDetailsController.remove);

// Get all passport details - CHANGE THIS TO /all
router.get('/employee/passport-details/all', employeePassportDetailsController.getAll);

// Get passport details by employee ID
router.get('/employee/passport-details/employee/:employeeId', employeePassportDetailsController.getByEmployeeId);

// Get passport details by ID - CHANGE THIS TO /by-id/:id
router.get('/employee/passport-details/by-id/:id', employeePassportDetailsController.getById);

module.exports = router;


// const express = require('express');
// const router = express.Router();
// const employeePassportDetailsController = require('../../controllers/employees/employeePassportDetails.controller');
// const validate = require('../../middlewares/validation.middleware');
// const { 
//   employeePassportDetailsSchema, 
//   updateEmployeePassportDetailsSchema 
// } = require('../../validations/employees/employeePassportDetails.validation');

// // Create employee passport details (Admin only)
// router.post('/employee/passport-details/add', validate(employeePassportDetailsSchema), employeePassportDetailsController.create);

// // Update employee passport details (Admin only)
// router.post('/employee/passport-details/update', validate(updateEmployeePassportDetailsSchema), employeePassportDetailsController.update);

// // Delete employee passport details (Admin only)
// router.delete('/employee/passport-details/delete/:id', employeePassportDetailsController.remove);

// // // Get all passport details
// // router.get('/employee/passport-details', employeePassportDetailsController.getAll);


// // // Get passport details by employee ID
// // router.get('/employee/passport-details/employee/:employeeId', employeePassportDetailsController.getByEmployeeId);

// // // Get passport details by ID 
// // router.get('/employee/passport-details/:id', employeePassportDetailsController.getById);

// // Get all passport details - ADD DEBUG LOG HERE

// // Add this specific route for testing
// router.get('/employee/passport-details/all', (req, res, next) => {
//   console.log('🟢 GET /employee/passport-details/all route hit');
//   employeePassportDetailsController.getAll(req, res, next);
// });



// router.get('/employee/passport-details', (req, res, next) => {
//   console.log('🟢 GET /employee/passport-details route hit - calling getAll');
//   employeePassportDetailsController.getAll(req, res, next);
// });

// // Get passport details by employee ID
// router.get('/employee/passport-details/employee/:employeeId', (req, res, next) => {
//   console.log('🟡 GET /employee/passport-details/employee/:employeeId route hit - calling getByEmployeeId');
//   employeePassportDetailsController.getByEmployeeId(req, res, next);
// });

// // Get passport details by ID - ADD DEBUG LOG HERE
// router.get('/employee/passport-details/:id', (req, res, next) => {
//   console.log('🔴 GET /employee/passport-details/:id route hit - calling getById with id:', req.params.id);
//   employeePassportDetailsController.getById(req, res, next);
// });

// module.exports = router;