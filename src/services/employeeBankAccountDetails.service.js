const EmployeeBankAccountDetails = require('../models/EmployeeBankAccountDetails');
const EmployeeMaster = require('../models/EmployeeMaster');
const CustomError = require('../exceptions/CustomError');
const { Op } = require('sequelize');

// Add new bank account details
const addBankAccountDetails = async (data) => {
  // Check if employee exists
  const employee = await EmployeeMaster.findByPk(data.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found', 404);
  }

  // Check if account number already exists
  const existingAccount = await EmployeeBankAccountDetails.findOne({
    where: { account_number: data.account_number }
  });
  if (existingAccount) {
    throw new CustomError('Account number already exists', 400);
  }

  // Check if employee already has bank account details
  const existingDetails = await EmployeeBankAccountDetails.findOne({
    where: { employee_id: data.employee_id }
  });
  if (existingDetails) {
    throw new CustomError('Bank account details already exist for this employee', 400);
  }

  return await EmployeeBankAccountDetails.create(data);
};

// Update bank account details
const updateBankAccountDetails = async (data) => {
  const bankAccountDetails = await EmployeeBankAccountDetails.findByPk(data.bank_id);
  if (!bankAccountDetails) {
    throw new CustomError('Bank account details not found', 404);
  }

  // Check account number uniqueness (if being updated)
  if (data.account_number && data.account_number !== bankAccountDetails.account_number) {
    const existingAccount = await EmployeeBankAccountDetails.findOne({
      where: {
        account_number: data.account_number,
        bank_id: { [Op.ne]: data.bank_id }
      }
    });
    if (existingAccount) {
      throw new CustomError('Account number already exists', 400);
    }
  }

  await bankAccountDetails.update(data);
  return bankAccountDetails;
};

// Delete bank account details
const deleteBankAccountDetails = async (bank_id) => {
  const deletedCount = await EmployeeBankAccountDetails.destroy({
    where: { bank_id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Bank account details not found', 404);
  }
};

// Get all bank account details
const getAllBankAccountDetails = async () => {
  return await EmployeeBankAccountDetails.findAll({
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
};

// Get bank account details by ID
const getBankAccountDetailsById = async (bank_id) => {
  const bankAccountDetails = await EmployeeBankAccountDetails.findByPk(bank_id, {
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!bankAccountDetails) {
    throw new CustomError('Bank account details not found', 404);
  }
  return bankAccountDetails;
};

// Get bank account details by employee ID
const getBankAccountDetailsByEmployeeId = async (employee_id) => {
  const bankAccountDetails = await EmployeeBankAccountDetails.findOne({
    where: { employee_id },
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!bankAccountDetails) {
    throw new CustomError('Bank account details not found for this employee', 404);
  }
  return bankAccountDetails;
};

module.exports = {
  addBankAccountDetails,
  updateBankAccountDetails,
  deleteBankAccountDetails,
  getAllBankAccountDetails,
  getBankAccountDetailsById,
  getBankAccountDetailsByEmployeeId
};