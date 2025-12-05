const express = require('express');
const router = express.Router();
const employeeDocumentChecklistController = require('../controllers/employeeDocumentChecklist.controller');
const validate = require('../middlewares/validation.middleware');
const upload = require('../middlewares/upload.middleware');
const { 
  employeeDocumentChecklistSchema,  
  updateEmployeeDocumentChecklistSchema  
} = require('../validations/employeeDocumentChecklist.validation');

const uploadFields = [
  { name: 'passport_size_photo', maxCount: 1 }, 
  { name: 'resume', maxCount: 1 },
  { name: 'signed_offer_letter', maxCount: 1 },
  { name: 'cheque_for_trainee', maxCount: 1 },
  { name: 'medical_certificate_for_trainee', maxCount: 1 },
  { name: 'pan_card', maxCount: 1 },
  { name: 'aadhaar_card', maxCount: 1 },
  { name: 'passport', maxCount: 1 },
  { name: 'tenth_marks_card', maxCount: 1 },
  { name: 'twelfth_marks_card', maxCount: 1 },
  { name: 'degree_marks_card_certificate', maxCount: 1 },
  { name: 'master_marks_card_certificate', maxCount: 1 },
  { name: 'current_local_address_proof', maxCount: 1 },
  { name: 'permanent_address_proof', maxCount: 1 },
  { name: 'experience_letter', maxCount: 1 },
  { name: 'relieving_letter', maxCount: 1 },
  { name: 'last_3months_payslip', maxCount: 3 },
];

// ✅ DEBUG ROUTE - Add this FIRST (before other routes)
router.get('/employee/document-checklist/debug/:id', employeeDocumentChecklistController.debugFilePaths);
     
// Create employee document checklist 
router.post(
  '/employee/document-checklist/add', 
  upload.fields(uploadFields),
  validate(employeeDocumentChecklistSchema), 
  employeeDocumentChecklistController.create
);
  
// Update employee document checklist with file upload support
router.post(
  '/employee/document-checklist/update', 
  upload.fields(uploadFields),
  validate(updateEmployeeDocumentChecklistSchema), 
  employeeDocumentChecklistController.update
);

// Delete employee document checklist (Admin only)
router.delete('/employee/document-checklist/delete/:id', employeeDocumentChecklistController.remove);

// Get all document checklists
router.get('/employee/document-checklist/all', employeeDocumentChecklistController.getAll);

// Get document checklist by employee ID
router.get('/employee/document-checklist/employee/:employeeId', employeeDocumentChecklistController.getByEmployeeId);

// Get document checklist by ID
router.get('/employee/document-checklist/by-id/:id', employeeDocumentChecklistController.getById);

// Generate unique document URL
router.post('/employee/document-checklist/generate-url', employeeDocumentChecklistController.generateDocumentUrl);

module.exports = router;