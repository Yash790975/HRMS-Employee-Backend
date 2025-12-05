const EmployeeChildrenDetails = require('../models/EmployeeChildrenDetails');
const EmployeeMaster = require('../models/EmployeeMaster');
const CustomError = require('../exceptions/CustomError');

// Add new children details
const addChildrenDetails = async (data) => {
  // Check if employee exists
  const employee = await EmployeeMaster.findByPk(data.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found', 404);
  }

  return await EmployeeChildrenDetails.create(data);
};
 
// Update children details
const updateChildrenDetails = async (data) => {
  const childrenDetails = await EmployeeChildrenDetails.findByPk(data.child_id);
  if (!childrenDetails) {
    throw new CustomError('Children details not found', 404);
  }

  await childrenDetails.update(data);
  return childrenDetails;
};

// Delete children details
const deleteChildrenDetails = async (child_id) => {
  const deletedCount = await EmployeeChildrenDetails.destroy({
    where: { child_id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Children details not found', 404);
  }
};

// Get all children details
const getAllChildrenDetails = async () => {
  return await EmployeeChildrenDetails.findAll({
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ] 
  });
};

// Get children details by ID
const getChildrenDetailsById = async (child_id) => {
  const childrenDetails = await EmployeeChildrenDetails.findByPk(child_id, {
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!childrenDetails) {
    throw new CustomError('Children details not found', 404);
  }
  return childrenDetails;
};

// Get children details by employee ID
// const getChildrenDetailsByEmployeeId = async (employee_id) => {
//   return await EmployeeChildrenDetails.findAll({
//     where: { employee_id },
//     include: [
//       {
//         model: EmployeeMaster,
//         attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//       }
//     ]
//   });
// };
// Get children details by employee ID
const getChildrenDetailsByEmployeeId = async (employee_id) => {
  // Check if employee exists
  const employee = await EmployeeMaster.findByPk(employee_id);
  if (!employee) {
    throw new CustomError('Employee not found', 404);
  }

  // Fetch children details
  const childrenDetails = await EmployeeChildrenDetails.findAll({
    where: { employee_id },
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });

  // Optional: throw error if employee exists but has no children records
  if (!childrenDetails || childrenDetails.length === 0) {
    throw new CustomError('No children details found for this employee', 404);
  }

  return childrenDetails;
};



module.exports = {
  addChildrenDetails,
  updateChildrenDetails,
  deleteChildrenDetails,
  getAllChildrenDetails,
  getChildrenDetailsById,
  getChildrenDetailsByEmployeeId
};