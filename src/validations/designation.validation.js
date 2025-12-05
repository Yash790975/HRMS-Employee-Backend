const Joi = require('joi');

const designationSchema = Joi.object({
  name: Joi.string().max(255).required().messages({
    'string.base': 'Designation name must be text only.',
    'string.empty': 'Please enter the designation name.', 
    'any.required': 'Designation name is required.',
    'string.max': 'Designation name cannot exceed 255 characters.'
  })
});

const updateDesignationSchema = designationSchema.keys({
  id: Joi.number().integer().required().messages({
    'number.base': 'Designation ID must be a valid number.',
    'number.integer': 'Designation ID must be a whole number.',
    'any.required': 'Designation ID is required for update.'
  })
});

module.exports = {
  designationSchema,
  updateDesignationSchema
};