const EmployeeStatusHistory = require('../models/EmployeeStatusHistory');
const EmployeeEmploymentDetails = require('../models/EmployeeEmploymentDetails');
const EmployeeMaster = require('../models/EmployeeMaster'); // Fixed: Import model, not service

const CustomError = require('../exceptions/CustomError');

// Add new status history
const addStatusHistory = async (data) => { 
  // Check if employment details exist
  const employment = await EmployeeEmploymentDetails.findByPk(data.employment_detail_id);
  if (!employment) {
    throw new CustomError('Employment details not found', 404);
  }

  // Check if updated_by employee exists (if provided)
  if (data.updated_by) {
    const updatedByEmployee = await EmployeeMaster.findOne({
      where: { employee_id: data.updated_by }
    });
    if (!updatedByEmployee) {
      throw new CustomError('Updated by employee not found', 404);
    }
  }

  return await EmployeeStatusHistory.create(data);
};

// Update status history
const updateStatusHistory = async (data) => {
  const statusHistory = await EmployeeStatusHistory.findByPk(data.id);
  if (!statusHistory) {
    throw new CustomError('Status history record not found', 404);
  }

  // Check if updated_by employee exists (if provided)
  if (data.updated_by) {
    const updatedByEmployee = await EmployeeMaster.findOne({
      where: { employee_id: data.updated_by }
    });
    if (!updatedByEmployee) {
      throw new CustomError('Updated by employee not found', 404);
    }
  }

  await statusHistory.update(data);
  return statusHistory;
};

// Delete status history
const deleteStatusHistory = async (id) => {
  const deletedCount = await EmployeeStatusHistory.destroy({
    where: { id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Status history record not found', 404);
  }
};

// Get all status history records
const getAllStatusHistory = async () => {
  try {
    // First, try without includes to test if data exists
    const simpleResult = await EmployeeStatusHistory.findAll({
      order: [['change_date', 'DESC']]
    });
    
    console.log('Simple query result:', simpleResult.length, 'records found');
    
    // If simple query works, try with includes
    const result = await EmployeeStatusHistory.findAll({
      include: [
        {
          model: EmployeeEmploymentDetails,
          as: 'employment_details',
          required: false, // LEFT JOIN instead of INNER JOIN
          include: [
            {
              model: EmployeeMaster,
              as: 'employee',
              required: false,
              attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
            }
          ]
        },
        {
          model: EmployeeMaster,
          as: 'updated_by_employee',
          required: false, // Makes the join optional
          attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
        }
      ],
      order: [['change_date', 'DESC']]
    });
    
    console.log('Query with includes result:', result.length, 'records found');
    return result;
    
  } catch (error) {
    console.error('Error in getAllStatusHistory:', error.message);
    console.error('Full error:', error);
    throw error;
  }
};

// Get status history by ID
const getStatusHistoryById = async (id) => {
  const statusHistory = await EmployeeStatusHistory.findByPk(id, {
    include: [
      {
        model: EmployeeEmploymentDetails,
        as: 'employment_details',
        include: [
          {
            model: EmployeeMaster,
            as: 'employee',
            attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
          }
        ]
      },
      {
        model: EmployeeMaster,
        as: 'updated_by_employee',
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!statusHistory) {
    throw new CustomError('Status history record not found', 404);
  }
  return statusHistory;
};

// Get status history by employment detail ID
// Get status history by employment detail ID
const getStatusHistoryByEmploymentId = async (employment_detail_id) => {
  const statusHistoryRecords = await EmployeeStatusHistory.findAll({
    where: { employment_detail_id },
    include: [
      {
        model: EmployeeEmploymentDetails,
        as: 'employment_details',
        include: [
          {
            model: EmployeeMaster,
            as: 'employee',
            attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
          }
        ]
      },
      {
        model: EmployeeMaster,
        as: 'updated_by_employee',
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ],
    order: [['change_date', 'DESC']]
  });

  // ✅ If no records found
  if (!statusHistoryRecords || statusHistoryRecords.length === 0) {
    throw new CustomError('Employee not found', 404);
  }

  // ✅ If records exist but employee detail is missing (edge case)
  const hasEmployee = statusHistoryRecords.some(
    record => record.employment_details && record.employment_details.employee
  );

  if (!hasEmployee) {
    throw new CustomError('Employee not found', 404);
  }

  return statusHistoryRecords;
};

// const getStatusHistoryByEmploymentId = async (employment_detail_id) => {
//   return await EmployeeStatusHistory.findAll({
//     where: { employment_detail_id },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         include: [
//           {
//             model: EmployeeMaster,
//             as: 'employee',
//             attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//           }
//         ]
//       },
//       {
//         model: EmployeeMaster,
//         as: 'updated_by_employee',
//         attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//       }
//     ],
//     order: [['change_date', 'DESC']]
//   });
// };

module.exports = {
  addStatusHistory,
  updateStatusHistory,
  deleteStatusHistory,
  getAllStatusHistory,
  getStatusHistoryById,
  getStatusHistoryByEmploymentId
};




























// const EmployeeStatusHistory = require('../models/EmployeeStatusHistory');
// // const EmployeeEmploymentDetails = require('../models/EmployeeEmploymentDetails');
// const EmployeeEmploymentDetails = require('../models/EmployeeEmploymentDetails')

// // const EmployeeMaster = require('./employeeMaster.service');
// const EmployeeMaster = require('../models/EmployeeMaster');

// const CustomError = require('../exceptions/CustomError');

// // Add new status history
// const addStatusHistory = async (data) => { 
//   // Check if employment details exist
//   const employment = await EmployeeEmploymentDetails.findByPk(data.employment_detail_id);
//   if (!employment) {
//     throw new CustomError('Employment details not found', 404);
//   }

//   // Check if updated_by employee exists (if provided)
//   if (data.updated_by) {
//     // const updatedByEmployee = await EmployeeMaster.findByPk(data.updated_by);
//     const updatedByEmployee = await EmployeeMaster.findOne({
//       where: { employee_id: data.updated_by }
//     });
//     if (!updatedByEmployee) {
//       throw new CustomError('Updated by employee not found', 404);
//     }
//   }

//   return await EmployeeStatusHistory.create(data);
// };

// // Update status history
// const updateStatusHistory = async (data) => {
//   const statusHistory = await EmployeeStatusHistory.findByPk(data.id);
//   if (!statusHistory) {
//     throw new CustomError('Status history record not found', 404);
//   }

//   // Check if updated_by employee exists (if provided)
//   if (data.updated_by) {
//     const updatedByEmployee = await EmployeeMaster.findByPk(data.updated_by);
//     if (!updatedByEmployee) {
//       throw new CustomError('Updated by employee not found', 404);
//     }
//   }

//   await statusHistory.update(data);
//   return statusHistory;
// };

// // Delete status history
// const deleteStatusHistory = async (id) => {
//   const deletedCount = await EmployeeStatusHistory.destroy({
//     where: { id }
//   });
//   if (deletedCount === 0) {
//     throw new CustomError('Status history record not found', 404);
//   }
// };

// // Get all status history records
// const getAllStatusHistory = async () => {
//   return await EmployeeStatusHistory.findAll({
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         include: [
//           {
//             model: EmployeeMaster,
//             as: 'employee',
//             attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//           }
//         ]
//       },
//       {
//         model: EmployeeMaster,
//         as: 'updated_by_employee',
//         attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//       }
//     ],
//     order: [['change_date', 'DESC']]
//   });
// };

// // Get status history by ID
// const getStatusHistoryById = async (id) => {
//   const statusHistory = await EmployeeStatusHistory.findByPk(id, {
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         include: [
//           {
//             model: EmployeeMaster,
//             as: 'employee',
//             attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//           }
//         ]
//       },
//       {
//         model: EmployeeMaster,
//         as: 'updated_by_employee',
//         attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//       }
//     ]
//   });
//   if (!statusHistory) {
//     throw new CustomError('Status history record not found', 404);
//   }
//   return statusHistory;
// };

// // Get status history by employment detail ID
// const getStatusHistoryByEmploymentId = async (employment_detail_id) => {
//   return await EmployeeStatusHistory.findAll({
//     where: { employment_detail_id },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         include: [
//           {
//             model: EmployeeMaster,
//             as: 'employee',
//             attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//           }
//         ]
//       },
//       {
//         model: EmployeeMaster,
//         as: 'updated_by_employee',
//         attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
//       }
//     ],
//     // order: [['change_date', 'DESC']],
//     order:  [['change_data', 'DESC']],
//   });
// };

// module.exports = {
//   addStatusHistory,
//   updateStatusHistory,
//   deleteStatusHistory,
//   getAllStatusHistory,
//   getStatusHistoryById,
//   getStatusHistoryByEmploymentId
// };