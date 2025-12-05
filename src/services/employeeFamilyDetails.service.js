const EmployeeFamilyDetails = require('../models/EmployeeFamilyDetails');
const EmployeeMaster = require('../models/EmployeeMaster');
const CustomError = require('../exceptions/CustomError');

// Add new family details 
const addFamilyDetails = async (data) => {
  // Check if employee exists
  const employee = await EmployeeMaster.findByPk(data.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found', 404);
  }
  
  // Check if employee already has family details
  const existingDetails = await EmployeeFamilyDetails.findOne({
    where: { employee_id: data.employee_id }
  });
  if (existingDetails) {
    throw new CustomError('Family details already exist for this employee', 400);
  }

  return await EmployeeFamilyDetails.create(data);
};

// Update family details
const updateFamilyDetails = async (data) => {
  const familyDetails = await EmployeeFamilyDetails.findByPk(data.family_id);
  if (!familyDetails) {
    throw new CustomError('Family details not found', 404);
  }

  await familyDetails.update(data);
  return familyDetails;
};

// Delete family details
const deleteFamilyDetails = async (family_id) => {
  const deletedCount = await EmployeeFamilyDetails.destroy({
    where: { family_id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Family details not found', 404);
  }
};

// Get all family details
const getAllFamilyDetails = async () => {
  return await EmployeeFamilyDetails.findAll({
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
};

// Get family details by ID
const getFamilyDetailsById = async (family_id) => {
  const familyDetails = await EmployeeFamilyDetails.findByPk(family_id, {
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!familyDetails) {
    throw new CustomError('Family details not found', 404);
  }
  return familyDetails;
};

// Get family details by employee ID
const getFamilyDetailsByEmployeeId = async (employee_id) => {
  const familyDetails = await EmployeeFamilyDetails.findOne({
    where: { employee_id },
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!familyDetails) {
    throw new CustomError('Family details not found for this employee', 404);
  }
  return familyDetails; 
};

module.exports = {
  addFamilyDetails,
  updateFamilyDetails,
  deleteFamilyDetails,
  getAllFamilyDetails,
  getFamilyDetailsById,
  getFamilyDetailsByEmployeeId
};