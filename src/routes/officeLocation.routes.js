const express = require('express');
const router = express.Router();
const officeLocationController = require('../controllers/officeLocation.controller');
const validate = require('../middlewares/validation.middleware');
const { officeLocationSchema, updateOfficeLocationSchema } = require('../validations/officeLocation.validation');

// Create a new office location (Admin only)
router.post('/employee/office-location/add', validate(officeLocationSchema), officeLocationController.create);

// Update an existing office location (Admin only)
router.post('/employee/office-location/update', validate(updateOfficeLocationSchema), officeLocationController.update);
 
// Delete an office location (Admin only)
router.delete('/employee/office-location/delete/:id', officeLocationController.remove);

// Get office location by ID
router.get('/employee/office-location/:id', officeLocationController.getById);

// Get all office locations
router.get('/employee/office-locations', officeLocationController.getAll);

module.exports = router;