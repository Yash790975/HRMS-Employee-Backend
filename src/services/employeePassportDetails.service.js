const EmployeePassportDetails = require('../models/EmployeePassportDetails');
const EmployeeMaster = require('../models/EmployeeMaster')


// const EmployeeMaster = require('../employeeMaster.service');
const CustomError = require('../exceptions/CustomError');
const { Op } = require('sequelize');
 
// Add new passport details
const addPassportDetails = async (data) => {
  // Check if employee exists
  const employee = await EmployeeMaster.findByPk(data.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found', 404);
  }

  // Check if passport number already exists
  const existingPassport = await EmployeePassportDetails.findOne({
    where: { passport_number: data.passport_number }
  });
  if (existingPassport) {
    throw new CustomError('Passport number already exists', 400); 
  }

  // Check if employee already has passport details
  const existingDetails = await EmployeePassportDetails.findOne({
    where: { employee_id: data.employee_id }
  });
  if (existingDetails) {
    throw new CustomError('Passport details already exist for this employee', 400);
  }

  return await EmployeePassportDetails.create(data);
};

// Update passport details
const updatePassportDetails = async (data) => {
  const passportDetails = await EmployeePassportDetails.findByPk(data.passport_id);
  if (!passportDetails) {
    throw new CustomError('Passport details not found', 404);
  }

  // Check passport number uniqueness (if being updated)
  if (data.passport_number && data.passport_number !== passportDetails.passport_number) {
    const existingPassport = await EmployeePassportDetails.findOne({
      where: { 
        passport_number: data.passport_number,
        passport_id: { [Op.ne]: data.passport_id }
      }
    });
    if (existingPassport) {
      throw new CustomError('Passport number already exists', 400);
    }
  }

  await passportDetails.update(data);
  return passportDetails;
};

// Delete passport details
const deletePassportDetails = async (passport_id) => {
  const deletedCount = await EmployeePassportDetails.destroy({
    where: { passport_id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Passport details not found', 404);
  }
};

// Get all passport details
// const getAllPassportDetails = async () => {
//   return await EmployeePassportDetails.findAll({
//     include: [
//       {
//         model: EmployeeMaster,
//         attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//       }
//     ]
//   });
// };
const getAllPassportDetails = async () => {
  try {
    return await EmployeePassportDetails.findAll({
      include: [
        {
          model: EmployeeMaster, 
          attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
        }
      ]
    });
  } catch (error) {
    console.error('getAllPassportDetails error:', error);
    throw error;
  }
};

// Get passport details by ID
const getPassportDetailsById = async (passport_id) => {
  const passportDetails = await EmployeePassportDetails.findByPk(passport_id, {
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!passportDetails) {
    throw new CustomError('Passport details not found', 404);
  }
  return passportDetails;
};

// Get passport details by employee ID
const getPassportDetailsByEmployeeId = async (employee_id) => {
  const passportDetails = await EmployeePassportDetails.findOne({
    where: { employee_id },
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!passportDetails) {
    throw new CustomError('Passport details not found for this employee', 404);
  }
  return passportDetails;
};

module.exports = {
  addPassportDetails,
  updatePassportDetails,
  deletePassportDetails,
  getAllPassportDetails,
  getPassportDetailsById,
  getPassportDetailsByEmployeeId
};