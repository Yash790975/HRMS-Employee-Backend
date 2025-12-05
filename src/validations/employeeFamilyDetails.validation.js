const Joi = require('joi');

const employeeFamilyDetailsSchema = Joi.object({
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.',
    'any.required': 'Employee ID is required.'
  }),

  fathers_full_name: Joi.string().max(100).allow('', null).messages({
    'string.base': "Father's full name must be text only.",
    'string.max': "Father's full name cannot exceed 100 characters."
  }),

  fathers_dob: Joi.date().allow(null).empty('').default(null).messages({ 
    'date.base': "Please enter a valid date for father's date of birth."
  }),

  fathers_occupation: Joi.string().max(100).allow('', null).messages({
    'string.base': "Father's occupation must be text only.",
    'string.max': "Father's occupation cannot exceed 100 characters."
  }),

  mothers_full_name: Joi.string().max(100).allow('', null).messages({
    'string.base': "Mother's full name must be text only.",
    'string.max': "Mother's full name cannot exceed 100 characters."
  }),

  mothers_dob: Joi.date().allow(null).empty('').default(null).messages({
    'date.base': "Please enter a valid date for mother's date of birth."
  }),

  mothers_occupation: Joi.string().max(100).allow('', null).messages({
    'string.base': "Mother's occupation must be text only.",
    'string.max': "Mother's occupation cannot exceed 100 characters."
  }), 

  spouse_full_name: Joi.string().max(100).allow('', null).messages({
    'string.base': "Spouse's full name must be text only.",
    'string.max': "Spouse's full name cannot exceed 100 characters."
  }),

  spouse_dob: Joi.alternatives().conditional('spouse_full_name', {
    is: Joi.string().not('').not(null),
    then: Joi.date().required().messages({
      'date.base': "Please enter a valid date for spouse's date of birth.",
      'any.required': "Spouse's date of birth is required when full name is provided."
    }),
    otherwise: Joi.date().allow(null).empty('').default(null)
  }),

  spouse_occupation: Joi.alternatives().conditional('spouse_full_name', {
    is: Joi.string().not('').not(null),
    then: Joi.string().max(100).required().messages({
      'string.base': "Spouse's occupation must be text only.",
      'string.max': "Spouse's occupation cannot exceed 100 characters.",
      'any.required': "Spouse's occupation is required when full name is provided."
    }),
    otherwise: Joi.string().max(100).allow('', null).optional()
  })
});

const updateEmployeeFamilyDetailsSchema = employeeFamilyDetailsSchema.keys({
  family_id: Joi.number().integer().required().messages({
    'number.base': 'Family ID must be a valid number.',
    'number.integer': 'Family ID must be a whole number.',
    'any.required': 'Family ID is required for update.'
  })
});

module.exports = {
  employeeFamilyDetailsSchema,
  updateEmployeeFamilyDetailsSchema
};























// const Joi = require('joi');

// const employeeFamilyDetailsSchema = Joi.object({
//   employee_id: Joi.number().integer().required().messages({
//     'number.base': 'Employee ID must be a valid number.',
//     'number.integer': 'Employee ID must be a whole number.',
//     'any.required': 'Employee ID is required.'
//   }),
  
//   fathers_full_name: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Father\'s full name must be text only.',
//     'string.max': 'Father\'s full name cannot exceed 100 characters.'
//   }),
  
//   fathers_dob: Joi.date().allow(null).messages({
//     'date.base': 'Please enter a valid date for father\'s date of birth.'
//   }),
  
//   fathers_occupation: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Father\'s occupation must be text only.',
//     'string.max': 'Father\'s occupation cannot exceed 100 characters.'
//   }),
  
//   mothers_full_name: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Mother\'s full name must be text only.',
//     'string.max': 'Mother\'s full name cannot exceed 100 characters.'
//   }),
  
//   mothers_dob: Joi.date().allow(null).messages({
//     'date.base': 'Please enter a valid date for mother\'s date of birth.'
//   }),
  
//   mothers_occupation: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Mother\'s occupation must be text only.',
//     'string.max': 'Mother\'s occupation cannot exceed 100 characters.'
//   }),
  
//   spouse_full_name: Joi.string().max(100).allow('', null).messages({
//     'string.base': 'Spouse\'s full name must be text only.',
//     'string.max': 'Spouse\'s full name cannot exceed 100 characters.'
//   }),
//    spouse_dob: Joi.alternatives().conditional('spouse_full_name', {
//     is: Joi.string().required().not('').not(null),
//     then: Joi.date().required().messages({
//       'date.base': "Please enter a valid date for spouse's date of birth.",
//       'any.required': "Spouse's date of birth is required when full name is provided.",
//     }),
//     otherwise: Joi.date().allow(null, '').optional()
//   }),

//   spouse_occupation: Joi.alternatives().conditional('spouse_full_name', {
//     is: Joi.string().required().not('').not(null),
//     then: Joi.string().max(100).required().messages({
//       'string.base': "Spouse's occupation must be text only.",
//       'string.max': "Spouse's occupation cannot exceed 100 characters.",
//       'any.required': "Spouse's occupation is required when full name is provided.",
//     }),
//     otherwise: Joi.string().max(100).allow('', null).optional()
//   })

//   // spouse_dob: Joi.date().allow('', null).messages({
//   //   'date.base': 'Please enter a valid date for spouse\'s date of birth.'
//   // }),
  
//   // spouse_occupation: Joi.string().max(100).allow('', null).messages({
//   //   'string.base': 'Spouse\'s occupation must be text only.',
//   //   'string.max': 'Spouse\'s occupation cannot exceed 100 characters.'
//   // })
// });

// const updateEmployeeFamilyDetailsSchema = employeeFamilyDetailsSchema.keys({
//   family_id: Joi.number().integer().required().messages({
//     'number.base': 'Family ID must be a valid number.',
//     'number.integer': 'Family ID must be a whole number.',
//     'any.required': 'Family ID is required for update.'
//   })
// });

// module.exports = {
//   employeeFamilyDetailsSchema,
//   updateEmployeeFamilyDetailsSchema
// };