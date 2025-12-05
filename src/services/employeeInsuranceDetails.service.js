const EmployeeInsuranceDetails = require('../models/EmployeeInsuranceDetails');
const EmployeeMaster = require('../models/EmployeeMaster');
const CustomError = require('../exceptions/CustomError');

// Add new insurance details 
const addInsuranceDetails = async (data) => {
  // Check if employee exists 
  const employee = await EmployeeMaster.findByPk(data.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found', 404);
  }

  // Check if employee already has insurance details
  const existingDetails = await EmployeeInsuranceDetails.findOne({
    where: { employee_id: data.employee_id }
  });
  if (existingDetails) {
    throw new CustomError('Insurance details already exist for this employee', 400);
  }

  return await EmployeeInsuranceDetails.create(data);
};

// Update insurance details
const updateInsuranceDetails = async (data) => {
  const insuranceDetails = await EmployeeInsuranceDetails.findByPk(data.insurance_id);
  if (!insuranceDetails) {
    throw new CustomError('Insurance details not found', 404);
  }

  await insuranceDetails.update(data);
  return insuranceDetails;
};

// Delete insurance details
const deleteInsuranceDetails = async (insurance_id) => {
  const deletedCount = await EmployeeInsuranceDetails.destroy({
    where: { insurance_id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Insurance details not found', 404);
  }
};

// Get all insurance details
const getAllInsuranceDetails = async () => {
  return await EmployeeInsuranceDetails.findAll({
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
};

// Get insurance details by ID
const getInsuranceDetailsById = async (insurance_id) => {
  const insuranceDetails = await EmployeeInsuranceDetails.findByPk(insurance_id, {
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!insuranceDetails) {
    throw new CustomError('Insurance details not found', 404);
  }
  return insuranceDetails;
};

// Get insurance details by employee ID
const getInsuranceDetailsByEmployeeId = async (employee_id) => {
  const insuranceDetails = await EmployeeInsuranceDetails.findOne({
    where: { employee_id },
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!insuranceDetails) {
    throw new CustomError('Insurance details not found for this employee', 404);
  }
  return insuranceDetails;
};

module.exports = {
  addInsuranceDetails,
  updateInsuranceDetails,
  deleteInsuranceDetails,
  getAllInsuranceDetails,
  getInsuranceDetailsById,
  getInsuranceDetailsByEmployeeId
};