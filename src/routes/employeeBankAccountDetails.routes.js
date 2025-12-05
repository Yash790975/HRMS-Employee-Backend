const express = require('express');
const router = express.Router();
const employeeBankAccountDetailsController = require('../controllers/employeeBankAccountDetails.controller');
const validate = require('../middlewares/validation.middleware');
const {  
  employeeBankAccountDetailsSchema, 
  updateEmployeeBankAccountDetailsSchema 
} = require('../validations/employeeBankAccountDetails.validation');

// Create employee bank account details (Admin only)
router.post('/employee/bank-account-details/add', validate(employeeBankAccountDetailsSchema), employeeBankAccountDetailsController.create);

// Update employee bank account details (Admin only)
router.post('/employee/bank-account-details/update', validate(updateEmployeeBankAccountDetailsSchema), employeeBankAccountDetailsController.update);

// Delete employee bank account details (Admin only)
router.delete('/employee/bank-account-details/delete/:id', employeeBankAccountDetailsController.remove);

// Get all bank account details 
router.get('/employee/bank-account-details/all', employeeBankAccountDetailsController.getAll);

// Get bank account details by employee ID
router.get('/employee/bank-account-details/employee/:employeeId', employeeBankAccountDetailsController.getByEmployeeId);

// Get bank account details by ID
router.get('/employee/bank-account-details/by-id/:id', employeeBankAccountDetailsController.getById);



module.exports = router;