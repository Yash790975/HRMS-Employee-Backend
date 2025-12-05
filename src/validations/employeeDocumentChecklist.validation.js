const Joi = require('joi');

// URL validation schema for document URLs
const urlSchema = Joi.string().uri().max(255).allow('', null).messages({
  'string.base': 'Document URL must be text.',
  'string.uri': 'Please provide a valid URL for the document.',
  'string.max': 'Document URL cannot exceed 255 characters. Please use a shorter URL or file hosting service.'
});
 
// URL array validation schema for multiple document URLs
const urlArraySchema = Joi.alternatives().try( 
  urlSchema, // Single URL
  Joi.array().items(urlSchema).max(3).messages({
    'array.max': 'Maximum 3 payslip files are allowed.'
  })
).messages({
  'alternatives.match': 'Payslip URL must be either a single URL or an array of URLs (max 3).'
});  

const employeeDocumentChecklistSchema = Joi.object({
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.',
    'any.required': 'Employee ID is required to create document checklist.'
  }),    
  
  passport_size_photo_url: urlSchema,
  resume_url: urlSchema,
  signed_offer_letter_url: urlSchema,
  cheque_for_trainee_url: urlSchema,
  medical_certificate_for_trainee_url: urlSchema,
  pan_card_url: urlSchema,
  aadhaar_card_url: urlSchema,
  passport_url: urlSchema,
  tenth_marks_card_url: urlSchema, 
  twelfth_marks_card_url: urlSchema,
  degree_marks_card_certificate_url: urlSchema,
  master_marks_card_certificate_url: urlSchema,
  current_local_address_proof_url: urlSchema,
  permanent_address_proof_url: urlSchema,
  experience_letter_url: urlSchema,
  relieving_letter_url: urlSchema,
  last_3months_payslip_url: urlArraySchema,
  
  physical_verification_date: Joi.date().allow(null).messages({
    'date.base': 'Please enter a valid physical verification date.'
  })
}).unknown(true); // ← ADD THIS: Allow file upload fields that aren't in the schema

const updateEmployeeDocumentChecklistSchema = employeeDocumentChecklistSchema.keys({
  checklist_id: Joi.number().integer().required().messages({
    'number.base': 'Checklist ID must be a valid number.',
    'number.integer': 'Checklist ID must be a whole number.',
    'any.required': 'Checklist ID is required for update.'
  })
}).unknown(true); // ← ADD THIS TOO: Allow file upload fields

module.exports = {
  employeeDocumentChecklistSchema,
  updateEmployeeDocumentChecklistSchema,
  urlSchema,
  urlArraySchema
};