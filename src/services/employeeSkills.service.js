const EmployeeSkills = require('../models/EmployeeSkills');
const EmployeeMaster = require('../models/EmployeeMaster');
const CustomError = require('../exceptions/CustomError');

// Add new employee skills
const addEmployeeSkills = async (data) => {  
  // Check if employee exists
  const employee = await EmployeeMaster.findByPk(data.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found', 404);
  }

  return await EmployeeSkills.create(data);
};
 
// Update employee skills
const updateEmployeeSkills = async (data) => {
  const employeeSkills = await EmployeeSkills.findByPk(data.skill_id);
  if (!employeeSkills) {
    throw new CustomError('Employee skills record not found', 404);
  }

  await employeeSkills.update(data);
  return employeeSkills;
};

// Delete employee skills
const deleteEmployeeSkills = async (skill_id) => {
  const deletedCount = await EmployeeSkills.destroy({
    where: { skill_id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Employee skills record not found', 404);
  }
};

// Get all employee skills
const getAllEmployeeSkills = async () => {
  return await EmployeeSkills.findAll({
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
};

// Get skills by ID
const getEmployeeSkillsById = async (skill_id) => {
  const employeeSkills = await EmployeeSkills.findByPk(skill_id, {
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!employeeSkills) {
    throw new CustomError('Employee skills record not found', 404);
  }
  return employeeSkills;
};

// Get skills by employee ID
// const getEmployeeSkillsByEmployeeId = async (employee_id) => {
//   return await EmployeeSkills.findAll({
//     where: { employee_id },
//     include: [
//       {
//         model: EmployeeMaster,
//         attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//       }
//     ]
//   });
// };

// Get skills by employee ID
const getEmployeeSkillsByEmployeeId = async (employee_id) => {
  // Check if employee exists
  const employee = await EmployeeMaster.findByPk(employee_id);
  if (!employee) {
    throw new CustomError('Employee not found', 404);
  }

  // Fetch employee skills
  const employeeSkills = await EmployeeSkills.findAll({
    where: { employee_id },
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });

  // Optional: throw error if employee exists but has no skill records
  if (!employeeSkills || employeeSkills.length === 0) {
    throw new CustomError('No skills found for this employee', 404);
  }

  return employeeSkills;
};


module.exports = {
  addEmployeeSkills,
  updateEmployeeSkills,
  deleteEmployeeSkills,
  getAllEmployeeSkills,
  getEmployeeSkillsById,
  getEmployeeSkillsByEmployeeId
};