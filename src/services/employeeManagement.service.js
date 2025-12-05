const EmployeeMaster = require('../models//EmployeeMaster');
const EmployeeEmploymentDetails = require('../models/EmployeeEmploymentDetails');
const Department = require('../models/Department');
const Designation = require('../models/Designation');
// const OfficeLocation = require('../../models/employees/OfficeLocation');
const OfficeLocation = require('../models/OfficeLocation');
const CustomError = require('../exceptions/CustomError');
const { Sequelize } = require('sequelize');
const EmployeeRole = require('../models/EmployeeRole');
 
// Get provisional employees (probation period)
const getProvisionalEmployees = async () => {
  return await EmployeeMaster.findAll({
    where: { is_active: true },
    include: [
      {
        model: EmployeeEmploymentDetails,
        as: 'employment_details',
        where: { 
          is_probation: true,
          is_confirmed_employee: false 
        },
        include: [
          { model: Department, as: 'department' },
          { model: Designation, as: 'designation' },
          { model: OfficeLocation, as: 'office_location' },
          // { model: EmployeeMaster, as: 'reporting_manager', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
          // { model: EmployeeMaster, as: 'reporting_hr', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] }
        ]
      }
    ],
    order: [['employee_code', 'ASC']]
  });
};

// Get permanent employees (confirmed)
const getPermanentEmployees = async () => {
  return await EmployeeMaster.findAll({
    where: { is_active: true },
    include: [
      {
        model: EmployeeEmploymentDetails,
        as: 'employment_details',
        where: { 
          is_confirmed_employee: true 
        },
        include: [
          { model: Department, as: 'department' },
          { model: Designation, as: 'designation' },
          { model: OfficeLocation, as: 'office_location' },
          // { model: EmployeeMaster, as: 'reporting_manager', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
          // { model: EmployeeMaster, as: 'reporting_hr', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] }
        ]
      }
    ],
    order: [['employee_code', 'ASC']]
  });
};

// Confirm employee (move from provisional to permanent)
const confirmEmployee = async (employee_id, confirmation_data) => {
  const transaction = await EmployeeMaster.sequelize.transaction();

  try {
    const employee = await EmployeeMaster.findByPk(employee_id);
    if (!employee) {
      throw new CustomError('Employee not found', 404);
    }

    const employment = await EmployeeEmploymentDetails.findOne({
      where: { employee_id }
    });
    if (!employment) {
      throw new CustomError('Employee employment details not found', 404);
    }

    // Update employment details to confirm employee
    await employment.update({
      is_probation: false,
      is_confirmed_employee: true,
      probation_confirmation_status: 'Confirmed',
      confirmation_date: confirmation_data.confirmation_date || new Date(),
      ...confirmation_data
    }, { transaction });

    await transaction.commit();

    return await EmployeeMaster.findByPk(employee_id, {
      include: [
        {
          model: EmployeeEmploymentDetails,
          as: 'employment_details',
          include: [
            { model: Department, as: 'department' },
            { model: Designation, as: 'designation' },
            { model: OfficeLocation, as: 'office_location' }
          ]
        }
      ]
    });
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

// Extend probation period
const extendProbation = async (employee_id, extension_data) => {
  const transaction = await EmployeeMaster.sequelize.transaction();

  try {
    const employment = await EmployeeEmploymentDetails.findOne({
      where: { employee_id }
    });
    if (!employment) {
      throw new CustomError('Employee employment details not found', 404);
    }

    await employment.update({
      probation_end_date: extension_data.new_probation_end_date,
      probation_confirmation_status: 'Extended',
      probation_period_days: extension_data.extended_days || employment.probation_period_days,
      ...extension_data
    }, { transaction });

    await transaction.commit();

    return employment;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

// Reject employee (terminate during probation)
const rejectEmployee = async (employee_id, rejection_data) => {
  const transaction = await EmployeeMaster.sequelize.transaction();

  try {
    const employment = await EmployeeEmploymentDetails.findOne({
      where: { employee_id }
    });
    if (!employment) {
      throw new CustomError('Employee employment details not found', 404);
    }

    await employment.update({
      probation_confirmation_status: 'Rejected',
      is_active: false,
      ...rejection_data
    }, { transaction });

    // Also deactivate the employee master record
    await EmployeeMaster.update(
      { is_active: false },
      { where: { employee_id }, transaction }
    );

    await transaction.commit();

    return employment;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

// Get employee statistics
// const getEmployeeStatistics = async () => {
//   const totalEmployees = await EmployeeMaster.count({
//     where: { is_active: true }
//   });

//   const provisionalEmployees = await EmployeeMaster.count({
//     where: { is_active: true },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         where: { 
//           is_probation: true,
//           is_confirmed_employee: false 
//         }
//       }
//     ]
//   });

//   const permanentEmployees = await EmployeeMaster.count({
//     where: { is_active: true },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         where: { 
//           is_confirmed_employee: true 
//         }
//       }
//     ]
//   });

//   // Fixed departmentWiseCount query
//   const departmentWiseCount = await EmployeeMaster.findAll({
//     where: { is_active: true },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         required: true,
//         include: [
//           { 
//             model: Department, 
//             as: 'department',
//             required: true
//           }
//         ]
//       }
//     ],
//     attributes: [
//       [Sequelize.col('employment_details.department.id'), 'department_id'],
//       [Sequelize.col('employment_details.department.name'), 'department_name'],
//       [Sequelize.fn('COUNT', Sequelize.col('EmployeeMaster.employee_id')), 'employee_count']
//     ],
//     group: [
//       'employment_details.department.id',
//       'employment_details.department.name'
//     ],
//     raw: true
//   });

//   // Get employment type statistics
//   const employmentTypeStats = await EmployeeMaster.findAll({
//     where: { is_active: true },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         required: true
//       }
//     ],
//     attributes: [
//       [Sequelize.col('employment_details.employment_type'), 'employment_type'],
//       [Sequelize.fn('COUNT', Sequelize.col('EmployeeMaster.employee_id')), 'count']
//     ],
//     group: ['employment_details.employment_type'],
//     raw: true
//   });

//   // Get employee role statistics
//   const employeeRoleStats = await EmployeeMaster.findAll({
//     where: { is_active: true },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         required: true
//       }
//     ],
//     attributes: [
//       [Sequelize.col('employment_details.employee_role'), 'employee_role'],
//       [Sequelize.fn('COUNT', Sequelize.col('EmployeeMaster.employee_id')), 'count']
//     ],
//     group: ['employment_details.employee_role'],
//     raw: true
//   });

//   return {
//     total_employees: totalEmployees,
//     provisional_employees: provisionalEmployees,
//     permanent_employees: permanentEmployees,
//     department_wise_count: departmentWiseCount,
//     employment_type_stats: employmentTypeStats,
//     employee_role_stats: employeeRoleStats
//   };
// };


// Get employee statistics
const getEmployeeStatistics = async () => {
  const totalEmployees = await EmployeeMaster.count({
    where: { is_active: true }
  });

  const provisionalEmployees = await EmployeeMaster.count({
    where: { is_active: true },
    include: [
      {
        model: EmployeeEmploymentDetails,
        as: 'employment_details',
        where: { 
          is_probation: true,
          is_confirmed_employee: false 
        }
      }
    ]
  });

  const permanentEmployees = await EmployeeMaster.count({
    where: { is_active: true },
    include: [
      {
        model: EmployeeEmploymentDetails,
        as: 'employment_details',
        where: { 
          is_confirmed_employee: true 
        }
      }
    ]
  });

  // Better approach: Use Sequelize ORM with proper aggregation
  const departmentWiseCount = await EmployeeEmploymentDetails.findAll({
    where: {
      '$employee.is_active$': true
    },
    include: [
      {
        model: EmployeeMaster,
        as: 'employee',
        attributes: [],
        required: true
      },
      {
        model: Department,
        as: 'department',
        attributes: ['id', 'name'],
        required: true
      }
    ],
    attributes: [
      [Sequelize.col('department.id'), 'department_id'],
      [Sequelize.col('department.name'), 'department_name'],
      [Sequelize.fn('COUNT', Sequelize.col('EmployeeEmploymentDetails.employee_id')), 'employee_count']
    ],
    group: ['department.id', 'department.name'],
    raw: true,
    nest: false
  });

  // Employment type statistics
  const employmentTypeStats = await EmployeeEmploymentDetails.findAll({
    where: {
      '$employee.is_active$': true
    },
    include: [
      {
        model: EmployeeMaster,
        as: 'employee',
        attributes: [],
        required: true
      }
    ],
    attributes: [
      'employment_type',
      [Sequelize.fn('COUNT', Sequelize.col('EmployeeEmploymentDetails.employee_id')), 'count']
    ],
    group: ['employment_type'],
    raw: true,
    nest: false
  }); 

  // Employee role statistics
  const employeeRoleStats = await EmployeeEmploymentDetails.findAll({
  where: {
    '$employee.is_active$': true
  },
  include: [
    {
      model: EmployeeRole,
      as: 'role', // ✅ correct alias here
      attributes: ['role_name'], // optional if you want to group by name
      required: true
    },
    {
      model: EmployeeMaster,
      as: 'employee',
      attributes: [],
      required: true
    }
  ],
  attributes: [
    [Sequelize.col('role.role_name'), 'role_name'],
    [Sequelize.fn('COUNT', Sequelize.col('EmployeeEmploymentDetails.employee_id')), 'count']
  ],
  group: ['role.role_name'],
  raw: true
});

  // const employeeRoleStats = await EmployeeEmploymentDetails.findAll({
  //   where: {
  //     '$employee.is_active$': true
  //   },
  //   include: [
  //     {
  //       model: EmployeeMaster,
  //       as: 'employee',
  //       attributes: [],
  //       required: true
  //     }
  //   ],
  //   attributes: [
  //     'employee_role',
  //     [Sequelize.fn('COUNT', Sequelize.col('EmployeeEmploymentDetails.employee_id')), 'count']
  //   ],
  //   group: ['employee_role'],
  //   raw: true,
  //   nest: false
  // });

  return {
    total_employees: totalEmployees,
    provisional_employees: provisionalEmployees,
    permanent_employees: permanentEmployees,
    department_wise_count: departmentWiseCount,
    employment_type_stats: employmentTypeStats,
    employee_role_stats: employeeRoleStats
  };
};



module.exports = {
  getProvisionalEmployees,
  getPermanentEmployees,
  confirmEmployee,
  extendProbation,
  rejectEmployee,
  getEmployeeStatistics
};


// const EmployeeMaster = require('../../models/employees/EmployeeMaster');
// const EmployeeEmploymentDetails = require('../../models/employees/EmployeeEmploymentDetails');
// const Department = require('../../models/employees/Department');
// const Designation = require('../../models/employees/Designation');
// const OfficeLocation = require('../../models/employees/OfficeLocation');
// const CustomError = require('../../exceptions/CustomError');

// // Get provisional employees (probation period)
// const getProvisionalEmployees = async () => {
//   return await EmployeeMaster.findAll({
//     where: { is_active: true },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         where: { 
//           is_probation: true,
//           is_confirmed_employee: false 
//         },
//         include: [
//           { model: Department, as: 'department' },
//           { model: Designation, as: 'designation' },
//           { model: OfficeLocation, as: 'office_location' },
//           { model: EmployeeMaster, as: 'reporting_manager', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
//           { model: EmployeeMaster, as: 'reporting_hr', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] }
//         ]
//       }
//     ],
//     order: [['employee_code', 'ASC']]
//   });
// };

// // Get permanent employees (confirmed)
// const getPermanentEmployees = async () => {
//   return await EmployeeMaster.findAll({
//     where: { is_active: true },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         where: { 
//           is_confirmed_employee: true 
//         },
//         include: [
//           { model: Department, as: 'department' },
//           { model: Designation, as: 'designation' },
//           { model: OfficeLocation, as: 'office_location' },
//           { model: EmployeeMaster, as: 'reporting_manager', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
//           { model: EmployeeMaster, as: 'reporting_hr', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] }
//         ]
//       }
//     ],
//     order: [['employee_code', 'ASC']]
//   });
// };

// // Confirm employee (move from provisional to permanent)
// const confirmEmployee = async (employee_id, confirmation_data) => {
//   const transaction = await EmployeeMaster.sequelize.transaction();

//   try {
//     const employee = await EmployeeMaster.findByPk(employee_id);
//     if (!employee) {
//       throw new CustomError('Employee not found', 404);
//     }

//     const employment = await EmployeeEmploymentDetails.findOne({
//       where: { employee_id }
//     });
//     if (!employment) {
//       throw new CustomError('Employee employment details not found', 404);
//     }

//     // Update employment details to confirm employee
//     await employment.update({
//       is_probation: false,
//       is_confirmed_employee: true,
//       probation_confirmation_status: 'Confirmed',
//       confirmation_date: confirmation_data.confirmation_date || new Date(),
//       ...confirmation_data
//     }, { transaction });

//     await transaction.commit();

//     return await EmployeeMaster.findByPk(employee_id, {
//       include: [
//         {
//           model: EmployeeEmploymentDetails,
//           as: 'employment_details',
//           include: [
//             { model: Department, as: 'department' },
//             { model: Designation, as: 'designation' },
//             { model: OfficeLocation, as: 'office_location' }
//           ]
//         }
//       ]
//     });
//   } catch (error) {
//     await transaction.rollback();
//     throw error;
//   }
// };

// // Extend probation period
// const extendProbation = async (employee_id, extension_data) => {
//   const transaction = await EmployeeMaster.sequelize.transaction();

//   try {
//     const employment = await EmployeeEmploymentDetails.findOne({
//       where: { employee_id }
//     });
//     if (!employment) {
//       throw new CustomError('Employee employment details not found', 404);
//     }

//     await employment.update({
//       probation_end_date: extension_data.new_probation_end_date,
//       probation_confirmation_status: 'Extended',
//       probation_period_days: extension_data.extended_days || employment.probation_period_days,
//       ...extension_data
//     }, { transaction });

//     await transaction.commit();

//     return employment;
//   } catch (error) {
//     await transaction.rollback();
//     throw error;
//   }
// };

// // Reject employee (terminate during probation)
// const rejectEmployee = async (employee_id, rejection_data) => {
//   const transaction = await EmployeeMaster.sequelize.transaction();

//   try {
//     const employment = await EmployeeEmploymentDetails.findOne({
//       where: { employee_id }
//     });
//     if (!employment) {
//       throw new CustomError('Employee employment details not found', 404);
//     }

//     await employment.update({
//       probation_confirmation_status: 'Rejected',
//       is_active: false,
//       ...rejection_data
//     }, { transaction });

//     // Also deactivate the employee master record
//     await EmployeeMaster.update(
//       { is_active: false },
//       { where: { employee_id }, transaction }
//     );

//     await transaction.commit();

//     return employment;
//   } catch (error) {
//     await transaction.rollback();
//     throw error;
//   }
// };

// // Get employee statistics
// const getEmployeeStatistics = async () => {
//   const totalEmployees = await EmployeeMaster.count({
//     where: { is_active: true }
//   });

//   const provisionalEmployees = await EmployeeMaster.count({
//     where: { is_active: true },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         where: { 
//           is_probation: true,
//           is_confirmed_employee: false 
//         }
//       }
//     ]
//   });

//   const permanentEmployees = await EmployeeMaster.count({
//     where: { is_active: true },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         where: { 
//           is_confirmed_employee: true 
//         }
//       }
//     ]
//   });

//   const departmentWiseCount = await EmployeeMaster.findAll({
//     where: { is_active: true },
//     include: [
//       {
//         model: EmployeeEmploymentDetails,
//         as: 'employment_details',
//         include: [
//           { model: Department, as: 'department' }
//         ]
//       }
//     ],
//     attributes: [],
//     group: ['employment_details.department.id'],
//     raw: true
//   });

//   return {
//     total_employees: totalEmployees,
//     provisional_employees: provisionalEmployees,
//     permanent_employees: permanentEmployees,
//     department_wise_count: departmentWiseCount
//   };
// };

// module.exports = {
//   getProvisionalEmployees,
//   getPermanentEmployees,
//   confirmEmployee,
//   extendProbation,
//   rejectEmployee,
//   getEmployeeStatistics
// };