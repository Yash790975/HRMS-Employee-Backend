const EmployeePriorExperience = require('../models/EmployeePriorExperience');
// const EmployeeMaster = require('./employeeMaster.service');
const EmployeeMaster = require('../models/EmployeeMaster');
const CustomError = require('../exceptions/CustomError');

// Add new prior experience
const addPriorExperience = async (data) => {
  // Check if employee exists
  const employee = await EmployeeMaster.findByPk(data.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found', 404);
  }

  return await EmployeePriorExperience.create(data);
};

// Update prior experience
const updatePriorExperience = async (data) => {
  const priorExperience = await EmployeePriorExperience.findByPk(data.experience_id);
  if (!priorExperience) {
    throw new CustomError('Prior experience record not found', 404);
  }

  await priorExperience.update(data);
  return priorExperience;
};

// Delete prior experience
const deletePriorExperience = async (experience_id) => {
  const deletedCount = await EmployeePriorExperience.destroy({
    where: { experience_id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Prior experience record not found', 404);
  }
};

// Get all prior experience records
const getAllPriorExperience = async () => {
  return await EmployeePriorExperience.findAll({
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
};

// Get prior experience by ID
const getPriorExperienceById = async (experience_id) => {
  const priorExperience = await EmployeePriorExperience.findByPk(experience_id, {
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!priorExperience) {
    throw new CustomError('Prior experience record not found', 404);
  }
  return priorExperience;
};

// Get prior experience by employee ID
// Get prior experience by employee ID
const getPriorExperienceByEmployeeId = async (employee_id) => {
  const priorExperiences = await EmployeePriorExperience.findAll({
    where: { employee_id },
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });

  // ✅ If no prior experience records found
  if (!priorExperiences || priorExperiences.length === 0) {
    throw new CustomError('Employee not found', 404);
  }

  // ✅ If records exist but employee detail is missing (edge case)
  const hasEmployee = priorExperiences.some(
    exp => exp.EmployeeMaster || exp.employee // Depending on alias
  );

  if (!hasEmployee) {
    throw new CustomError('Employee not found', 404);
  }

  return priorExperiences;
};

// const getPriorExperienceByEmployeeId = async (employee_id) => {
//   return await EmployeePriorExperience.findAll({
//     where: { employee_id },
//     include: [
//       {
//         model: EmployeeMaster,
//         attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//       }
//     ]
//   });
// };

module.exports = {
  addPriorExperience,
  updatePriorExperience,
  deletePriorExperience,
  getAllPriorExperience,
  getPriorExperienceById,
  getPriorExperienceByEmployeeId
};