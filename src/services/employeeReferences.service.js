const EmployeeReferences = require('../models/EmployeeReferences');
const EmployeeMaster = require('../models/EmployeeMaster');
const CustomError = require('../exceptions/CustomError');

// Add new employee reference
const addEmployeeReference = async (data) => {
  // Check if employee exists
  const employee = await EmployeeMaster.findByPk(data.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found', 404);
  }

  return await EmployeeReferences.create(data);
};

// Update employee reference
const updateEmployeeReference = async (data) => {
  const employeeReference = await EmployeeReferences.findByPk(data.reference_id);
  if (!employeeReference) {
    throw new CustomError('Employee reference not found', 404);
  }

  await employeeReference.update(data);
  return employeeReference;
};

// Delete employee reference
const deleteEmployeeReference = async (reference_id) => {
  const deletedCount = await EmployeeReferences.destroy({
    where: { reference_id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Employee reference not found', 404);
  }
};

// Get all employee references
const getAllEmployeeReferences = async () => {
  return await EmployeeReferences.findAll({
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
};

// Get employee reference by ID
const getEmployeeReferenceById = async (reference_id) => {
  const employeeReference = await EmployeeReferences.findByPk(reference_id, {
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!employeeReference) {
    throw new CustomError('Employee reference not found', 404);
  }
  return employeeReference;
};

// Get employee references by employee ID
const getEmployeeReferencesByEmployeeId = async (employee_id) => {
  const employeeReference = await EmployeeReferences.findAll({
    where: { employee_id },
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!employeeReference) {
    throw new CustomError('Employee not found', 404);
  }
  return employeeReference;
};

module.exports = {
  addEmployeeReference,
  updateEmployeeReference,
  deleteEmployeeReference,
  getAllEmployeeReferences,
  getEmployeeReferenceById,
  getEmployeeReferencesByEmployeeId
};