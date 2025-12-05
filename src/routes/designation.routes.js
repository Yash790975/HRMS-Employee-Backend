const express = require('express');
const router = express.Router();
const designationController = require('../controllers/designation.controller');
const validate = require('../middlewares/validation.middleware');
const { designationSchema, updateDesignationSchema } = require('../validations/designation.validation');
 
// Create a new designation (Admin only)
router.post('/employee/designation/add', validate(designationSchema), designationController.create);

// Update an existing designation (Admin only)
router.post('/employee/designation/update', validate(updateDesignationSchema), designationController.update);

// Delete a designation (Admin only)
router.delete('/employee/designation/delete/:id', designationController.remove);

// Get designation by ID
router.get('/employee/designation/:id', designationController.getById);

// Get all designations
router.get('/employee/designations', designationController.getAll);

module.exports = router;



























































