const Joi = require('joi');

const officeLocationSchema = Joi.object({
  name: Joi.string().max(200).required().messages({
    'string.base': 'Office name must be text only.',
    'string.empty': 'Please enter the office name.',
    'any.required': 'Office name is required.',
    'string.max': 'Office name cannot exceed 200 characters.'
  }),

  city: Joi.string().max(100).required().messages({
    'string.base': 'City must be text only.',
    'string.empty': 'Please enter the city name.',
    'any.required': 'City is required.', 
    'string.max': 'City name cannot exceed 100 characters.'
  }),
  
  state: Joi.string().max(100).required().messages({
    'string.base': 'State must be text only.',
    'string.empty': 'Please enter the state name.',
    'any.required': 'State is required.',
    'string.max': 'State name cannot exceed 100 characters.'
  }),
  
  country: Joi.string().max(100).required().messages({
    'string.base': 'Country must be text only.',
    'string.empty': 'Please enter the country name.',
    'any.required': 'Country is required.',
    'string.max': 'Country name cannot exceed 100 characters.'
  }),
  
  full_address: Joi.string().max(255).required().messages({
    'string.base': 'Full address must be text only.',
    'string.empty': 'Please enter the full address.',
    'any.required': 'Full address is required.',
    'string.max': 'Full address cannot exceed 255 characters.'
  }),
  
  pincode: Joi.string().max(20).required().messages({
    'string.base': 'Pincode must be text only.',
    'string.empty': 'Please enter the pincode.',
    'any.required': 'Pincode is required.',
    'string.max': 'Pincode cannot exceed 20 characters.'
  }),
  
  latitude: Joi.number().precision(7).allow(null, '').messages({
    'number.base': 'Latitude must be a valid number.',
    'number.precision': 'Latitude can have maximum 7 decimal places.'
  }),
  
  longitude: Joi.number().precision(7).allow(null, '').messages({
    'number.base': 'Longitude must be a valid number.',
    'number.precision': 'Longitude can have maximum 7 decimal places.'
  })
});

const updateOfficeLocationSchema = officeLocationSchema.keys({
  id: Joi.number().integer().required().messages({
    'number.base': 'Office location ID must be a valid number.',
    'number.integer': 'Office location ID must be a whole number.',
    'any.required': 'Office location ID is required for update.'
  })
});

module.exports = {
  officeLocationSchema,
  updateOfficeLocationSchema
};
