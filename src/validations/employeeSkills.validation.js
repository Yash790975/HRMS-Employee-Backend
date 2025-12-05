const Joi = require('joi');

const employeeSkillsSchema = Joi.object({
  employee_id: Joi.number().integer().required().messages({
    'number.base': 'Employee ID must be a valid number.',
    'number.integer': 'Employee ID must be a whole number.',
    'any.required': 'Employee ID is required.'
  }),
  
  skill_area: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Skill area must be text only.',
    'string.max': 'Skill area cannot exceed 100 characters.'
  }),
  
  skills_acquired: Joi.string().allow('', null).messages({
    'string.base': 'Skills acquired must be text only.'
  }),
  
  certification_grade: Joi.string().max(100).allow('', null).messages({
    'string.base': 'Certification/Grade must be text only.',
    'string.max': 'Certification/Grade cannot exceed 100 characters.'
  }),
  
  project_summary: Joi.string().allow('', null).messages({
    'string.base': 'Project summary must be text only.'
  })
});

const updateEmployeeSkillsSchema = employeeSkillsSchema.keys({
  skill_id: Joi.number().integer().required().messages({
    'number.base': 'Skill ID must be a valid number.',
    'number.integer': 'Skill ID must be a whole number.',
    'any.required': 'Skill ID is required for update.'
  })
});

module.exports = {
  employeeSkillsSchema,
  updateEmployeeSkillsSchema
};