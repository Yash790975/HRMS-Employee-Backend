  const EmployeeMaster = require('../models/EmployeeMaster');
  const EmployeeEmploymentDetails = require('../models/EmployeeEmploymentDetails');
  const EmployeeStatusHistory = require('../models/EmployeeStatusHistory');
  const Department = require('../models/Department');
  const Designation = require('../models/Designation');
  const OfficeLocation = require('../models/OfficeLocation');
  const EmployeeRole = require('../models/EmployeeRole');
  const CustomError = require('../exceptions/CustomError');
  const nodemailer = require('nodemailer');
  const { hashPassword, comparePassword, generateAdminKey } = require("../utils/encryption");
  const { Op } = require('sequelize');

  
// In-memory OTP store for employees
const employeeOtpStore = {};

  const normalizeDate = (value) => {
    if (!value) return null;                  // null, undefined, "", 0
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : value; // if invalid → return null
  };


  const generateEmployeeCode = async (roleId, employeeId) => {
    const role = await EmployeeRole.findByPk(roleId);
    if (!role) {
      throw new CustomError('Employee role not found', 404);
    }

    const paddedId = employeeId.toString().padStart(4, '0');
    const rolePrefixes = {
      'Employee': 'EMP',
      'Manager': 'MAN',
      'HR': 'HR',
      'Finance': 'FIN',
      'IT': 'IT',
      'Admin': 'ADM'
    };

    const prefix = rolePrefixes[role.role_name] || 'EMP';
    return `${prefix}${paddedId}`;
  };

  
  const addEmployee = async (employeeData, employmentData) => {
    const transaction = await EmployeeMaster.sequelize.transaction();

    try {
      // Uniqueness checks
      const existingByMobile = await EmployeeMaster.findOne({
        where: { employee_mobile_number: employeeData.employee_mobile_number },
        transaction
      });
      if (existingByMobile) {
        throw new CustomError('Mobile number is already in use by another employee', 400);
      }

      if (employeeData.aadhaar_number) {
        const existingByAadhaar = await EmployeeMaster.findOne({
          where: { aadhaar_number: employeeData.aadhaar_number },
          transaction
        }); 
        if (existingByAadhaar) {
          throw new CustomError('Aadhaar number is already in use', 400);
        }
      }

      if (employeeData.pan_number) {
        const existingByPan = await EmployeeMaster.findOne({
          where: { pan_number: employeeData.pan_number },
          transaction
        });
        if (existingByPan) {
          throw new CustomError('PAN number is already in use', 400);
        }
      }

      if (employeeData.personal_email) {
        const existingByEmail = await EmployeeMaster.findOne({
          where: { personal_email: employeeData.personal_email },
          transaction
        });
        if (existingByEmail) {
          throw new CustomError('Personal email is already in use', 400);
        }
      }

      if (employmentData?.official_email) {
        const existingByOfficialEmail = await EmployeeEmploymentDetails.findOne({
          where: { official_email: employmentData.official_email },
          transaction
        });
        if (existingByOfficialEmail) {
          throw new CustomError('Official email is already in use', 400);
        }
      }

      // Validate foreign keys
      if (employmentData.reporting_location) {
        const locationExists = await OfficeLocation.findByPk(
          employmentData.reporting_location,
          { transaction }
        );
        if (!locationExists) {
          throw new CustomError(
            `Office location with ID ${employmentData.reporting_location} does not exist`,
            400
          );
        }
      }

      if (employmentData.department_id) {
        const departmentExists = await Department.findByPk(
          employmentData.department_id,
          { transaction }
        );
        if (!departmentExists) {
          throw new CustomError(
            `Department with ID ${employmentData.department_id} does not exist`,
            400
          );
        }
      }
 
      if (employmentData.designation_id) {
        const designationExists = await Designation.findByPk(
          employmentData.designation_id,
          { transaction }
        );
        if (!designationExists) {
          throw new CustomError(
            `Designation with ID ${employmentData.designation_id} does not exist`,
            400
          );
        }
      }

      if (employmentData.role_id) {
        const roleExists = await EmployeeRole.findByPk(
          employmentData.role_id,
          { transaction }
        );
        if (!roleExists) {
          throw new CustomError(
            `Employee role with ID ${employmentData.role_id} does not exist`,
            400
          );
        }
      }

      // ===================================================================
      // NEW: Generate masterpasskey and hash password
      // ===================================================================
      // const employeeKey = generateAdminKey(); // Reusing admin key generator
      // employeeData.masterpasskey = employeeKey;

      // // Store temp password before hashing (to send in email)
      // const tempPassword = employeeData.password;
      
      // // Hash password using bcrypt
      // employeeData.password = await hashPassword(employeeData.password);
      const employeeKey = generateAdminKey();
      employeeData.masterpasskey = employeeKey; 

      // Generate a temporary password for later use (when activated)
      const tempPassword = generateRandomPassword();
      employeeData.password = await hashPassword(tempPassword);
      // ===================================================================

      // Create employee with a temporary code and enforce is_active = false
      const employee = await EmployeeMaster.create({
        ...employeeData,
        employee_code: 'TEMP',
        is_active: false  // Enforce is_active as false for new employees
      }, { transaction });

      // Generate and set real employee code
      const employeeCode = await generateEmployeeCode(employmentData.role_id, employee.employee_id);
      await employee.update({ employee_code: employeeCode }, { transaction });

      // Normalize dates before insert
      employmentData.probation_start_date = normalizeDate(employmentData.probation_start_date);
      employmentData.probation_end_date = normalizeDate(employmentData.probation_end_date);
      employmentData.date_of_joining = normalizeDate(employmentData.date_of_joining);
      employmentData.confirmation_date = normalizeDate(employmentData.confirmation_date);

      // Create employment details
      const employmentDetails = await EmployeeEmploymentDetails.create({
        ...employmentData,
        employee_id: employee.employee_id
      }, { transaction });

      // Create initial status history
      const statusHistory = await EmployeeStatusHistory.create({
        employment_detail_id: employmentDetails.id,
        status: 'On_Progress',
        change_date: new Date(),
        reason: 'Initial employee creation',
        updated_by: employeeData.created_by || null
      }, { transaction });

      // ===================================================================
      // NEW: Send welcome email with temporary password
      // ===================================================================
      
      // ===================================================================

      await transaction.commit();

      // Remove sensitive data before returning
      const employeeReturn = employee.toJSON();
      employeeReturn.masterpasskey = "";
      delete employeeReturn.password;

      return {
        employee: employeeReturn,
        employmentDetails,
        statusHistory
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  };


  const updateEmployee = async (employeeData, employmentData) => {
    const transaction = await EmployeeMaster.sequelize.transaction();

    try {
      const employee = await EmployeeMaster.findByPk(employeeData.employee_id, { transaction });
      if (!employee) {
        throw new CustomError('Employee not found', 404);
      }

      // Mobile uniqueness
      if (employeeData.employee_mobile_number && employeeData.employee_mobile_number !== employee.employee_mobile_number) {
        const existingByMobile = await EmployeeMaster.findOne({
          where: {
            employee_mobile_number: employeeData.employee_mobile_number,
            employee_id: { [Op.ne]: employeeData.employee_id }
          },
          transaction
        });
        if (existingByMobile) {
          throw new CustomError('Mobile number is already in use by another employee', 400);
        }
      }

      // Aadhaar uniqueness
      if (employeeData.aadhaar_number && employeeData.aadhaar_number !== employee.aadhaar_number) {
        const existingByAadhaar = await EmployeeMaster.findOne({
          where: {
            aadhaar_number: employeeData.aadhaar_number,
            employee_id: { [Op.ne]: employeeData.employee_id }
          },
          transaction
        });
        if (existingByAadhaar) {
          throw new CustomError('Aadhaar number is already in use', 400);
        }
      }

      // PAN uniqueness
      if (employeeData.pan_number && employeeData.pan_number !== employee.pan_number) {
        const existingByPan = await EmployeeMaster.findOne({
          where: {
            pan_number: employeeData.pan_number,
            employee_id: { [Op.ne]: employeeData.employee_id }
          },
          transaction
        });
        if (existingByPan) {
          throw new CustomError('PAN number is already in use', 400);
        }
      }

      // Personal email uniqueness
      if (employeeData.personal_email && employeeData.personal_email !== employee.personal_email) {
        const existingByEmail = await EmployeeMaster.findOne({
          where: {
            personal_email: employeeData.personal_email,
            employee_id: { [Op.ne]: employeeData.employee_id }
          },
          transaction
        });
        if (existingByEmail) {
          throw new CustomError('Personal email is already in use', 400);
        }
      }

      // Update employee master data
      await employee.update(employeeData, { transaction });

      // Update employment details if provided
      let employmentDetails = null;
      if (employmentData) {
        employmentDetails = await EmployeeEmploymentDetails.findOne({
          where: { employee_id: employeeData.employee_id },
          transaction
        });

        if (employmentDetails) {
          // If role changed, generate new code and update employee_code
          if (employmentData.role_id && employmentData.role_id !== employmentDetails.role_id) {
            const newEmployeeCode = await generateEmployeeCode(employmentData.role_id, employee.employee_id);
            await employee.update({ employee_code: newEmployeeCode }, { transaction });
          }

          // Normalize dates before update
          employmentData.probation_start_date = normalizeDate(employmentData.probation_start_date);
          employmentData.probation_end_date = normalizeDate(employmentData.probation_end_date);
          employmentData.date_of_joining = normalizeDate(employmentData.date_of_joining);
          employmentData.confirmation_date = normalizeDate(employmentData.confirmation_date);

          await employmentDetails.update(employmentData, { transaction });

        } else {
          // If no employmentDetails found but employmentData provided, create it
          employmentDetails = await EmployeeEmploymentDetails.create({
            ...employmentData,
            employee_id: employee.employee_id
          }, { transaction });
        }
      }

      await transaction.commit();

      return {
        employee,
        employmentDetails
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  };





const deleteEmployee = async (employee_id) => {
  const transaction = await EmployeeMaster.sequelize.transaction();

  try {
    // Check if employee exists first
    const employee = await EmployeeMaster.findByPk(employee_id, { transaction });
    if (!employee) {
      throw new CustomError('Employee not found', 404);
    }

    console.log(`\n${'='.repeat(70)}`);
    console.log(`🗑️  DELETING EMPLOYEE: ${employee.first_name} ${employee.last_name} (ID: ${employee_id})`);
    console.log(`${'='.repeat(70)}\n`);

    // Find employment details (if any)
    const employmentDetails = await EmployeeEmploymentDetails.findOne({
      where: { employee_id },
      transaction
    });

    if (employmentDetails) {
      // Delete status history for the employment details
      await EmployeeStatusHistory.destroy({
        where: { employment_detail_id: employmentDetails.id },
        transaction
      });
      console.log('✅ Deleted status history');
    }

    // Delete employment details
    await EmployeeEmploymentDetails.destroy({
      where: { employee_id },
      transaction
    });
    console.log('✅ Deleted employment details');

    // ========================================
    // DELETE ALL CHILD TABLE RECORDS
    // ========================================

    // 1. ✅ Delete Document Checklist AND FILES 
    try {
      console.log('\n📎 Deleting document checklist and files...');
        
      const { deleteDocumentChecklistByEmployeeId } = require('./employeeDocumentChecklist.service');
      const result = await deleteDocumentChecklistByEmployeeId(employee_id);
      
      if (result.deleted) {
        console.log(`✅ Document checklist and files deleted: ${result.message}`);
      } else {
        console.log(`ℹ️ ${result.message}`);
      }
    } catch (err) {
      console.log('⚠️ No document checklist found or already deleted');
    }

    // 2. Delete Passport Details
    try {
      const EmployeePassportDetails = require('../models/EmployeePassportDetails');
      await EmployeePassportDetails.destroy({
        where: { employee_id },
        transaction
      });
      console.log('✅ Deleted passport details');
    } catch (err) {
      console.log('ℹ️ No passport details found');
    }

    // 3. Delete Prior Experience
    try {
      const EmployeePriorExperience = require('../models/EmployeePriorExperience');
      await EmployeePriorExperience.destroy({
        where: { employee_id },
        transaction
      });
      console.log('✅ Deleted prior experience');
    } catch (err) {
      console.log('ℹ️ No prior experience found');
    }

    // 4. Delete Skills
    try {
      const EmployeeSkills = require('../models/EmployeeSkills');
      await EmployeeSkills.destroy({
        where: { employee_id },
        transaction
      });
      console.log('✅ Deleted skills');
    } catch (err) {
      console.log('ℹ️ No skills found');
    }

    // 5. Delete Family Details
    try {
      const EmployeeFamilyDetails = require('../models/EmployeeFamilyDetails');
      await EmployeeFamilyDetails.destroy({
        where: { employee_id },
        transaction
      });
      console.log('✅ Deleted family details');
    } catch (err) {
      console.log('ℹ️ No family details found');
    }

    // 6. Delete Insurance Details
    try {
      const EmployeeInsuranceDetails = require('../models/EmployeeInsuranceDetails');
      await EmployeeInsuranceDetails.destroy({
        where: { employee_id },
        transaction
      });
      console.log('✅ Deleted insurance details');
    } catch (err) {
      console.log('ℹ️ No insurance details found');
    }

    // 7. Delete Children Details
    try {
      const EmployeeChildrenDetails = require('../models/EmployeeChildrenDetails');
      await EmployeeChildrenDetails.destroy({
        where: { employee_id },
        transaction
      });
      console.log('✅ Deleted children details');
    } catch (err) {
      console.log('ℹ️ No children details found');
    }

    // 8. Delete Bank Account Details
    try {
      const EmployeeBankAccountDetails = require('../models/EmployeeBankAccountDetails');
      await EmployeeBankAccountDetails.destroy({
        where: { employee_id },
        transaction
      });
      console.log('✅ Deleted bank account details');
    } catch (err) {
      console.log('ℹ️ No bank account details found');
    }

    // 9. Delete References
    try {
      const EmployeeReferences = require('../models/EmployeeReferences');
      await EmployeeReferences.destroy({
        where: { employee_id },
        transaction
      });
      console.log('✅ Deleted references'); 
    } catch (err) {
      console.log('ℹ️ No references found'); 
    }
 
    // 10. ✅ FIXED: Delete Employee Tasks and Task History in correct order
try {
  const EmployeeTasks = require('../models/EmployeeTasks');
  const EmployeeTaskHistory = require('../models/EmployeeTaskHistory');
  
  // STEP 1: Find all tasks for this employee
  const employeeTasks = await EmployeeTasks.findAll({
    where: { employee_id },
    attributes: ['task_id'],
    transaction
  });
  
  if (employeeTasks.length > 0) {
    const taskIds = employeeTasks.map(task => task.task_id);
    
    // STEP 2: Delete task history FIRST (child records)
    const deletedHistoryCount = await EmployeeTaskHistory.destroy({
      where: { task_id: taskIds },
      transaction
    });
    
    if (deletedHistoryCount > 0) {
      console.log(`✅ Deleted ${deletedHistoryCount} employee task history record(s)`);
    }
    
    // STEP 3: Delete tasks SECOND (parent records)
    const deletedTasksCount = await EmployeeTasks.destroy({
      where: { employee_id },
      transaction
    });
    
    console.log(`✅ Deleted ${deletedTasksCount} employee task(s)`);
  } else {
    console.log('ℹ️ No employee tasks found');
  }
} catch (err) {
  console.log('⚠️ Error deleting employee tasks:', err.message);
  throw err; // Re-throw to trigger rollback
}

// 11. ✅ Delete Employee Leave Requests
try {
  const EmployeeLeaveRequest = require('../models/EmployeeLeaveRequest');
  const EmployeeLeaveRequestCount = await EmployeeLeaveRequest.destroy({
    where: { employee_id },
    transaction
  });
  if (EmployeeLeaveRequestCount > 0) {
    console.log(`✅ Deleted ${EmployeeLeaveRequestCount} employee leave request(s)`);
  } else {
    console.log('ℹ️ No employee leave requests found');
  }
} catch (err) {
  console.log('ℹ️ No employee leave requests found or error:', err.message);
}

    // ========================================
    // ADD MORE CHILD TABLES HERE IF NEEDED
    // ========================================
    // If you discover more foreign key constraints, add them here following the same pattern:
    /*
    try {
      const SomeOtherModel = require('../models/SomeOtherModel');
      await SomeOtherModel.destroy({
        where: { employee_id },
        transaction
      });
      console.log('✅ Deleted some other model records');
    } catch (err) {
      console.log('ℹ️ No some other model records found');
    }
    */

    // ========================================
    // FINALLY DELETE THE EMPLOYEE
    // ========================================

    const deletedCount = await EmployeeMaster.destroy({
      where: { employee_id },
      transaction
    });

    if (deletedCount === 0) { 
      throw new CustomError('Employee not found', 404);
    }

    console.log('\n✅ Employee master record deleted');

    await transaction.commit();
    
    console.log(`\n${'='.repeat(70)}`);
    console.log('✅ EMPLOYEE DELETION COMPLETED SUCCESSFULLY');
    console.log(`${'='.repeat(70)}\n`);
    
    return { 
      success: true,
      deletedCount,
      message: 'Employee and all related records (including tasks and files) deleted successfully'
    };

  } catch (error) {
    await transaction.rollback();
    console.error('\n❌ Error during employee deletion:', error.message);
    throw error;
  }
};

  /**
   * Get all employees with employment details and related lookups
   */
  const getAllEmployees = async () => {
    return await EmployeeMaster.findAll({
      // where: { is_active: true },
      include: [
        {
          model: EmployeeEmploymentDetails,
          as: 'employment_details',
          include: [
            { model: Department, as: 'department' },
            { model: Designation, as: 'designation' },
            { model: OfficeLocation, as: 'office_location' },
            { model: EmployeeRole, as: 'role' },
            {
              model: EmployeeStatusHistory,
              as: 'status_history',
              separate: true,
              order: [['change_date', 'DESC']]
            }
          ]
        }
      ],
      order: [['employee_code', 'ASC']]
    });
  };

  /**
   * Get a single employee by PK with nested includes
   */
  const getEmployeeById = async (employee_id) => {
    const employee = await EmployeeMaster.findByPk(employee_id, {
      include: [
        {
          model: EmployeeEmploymentDetails,
          as: 'employment_details',
          include: [
            { model: Department, as: 'department' },
            { model: Designation, as: 'designation' },
            { model: OfficeLocation, as: 'office_location' },
            { model: EmployeeRole, as: 'role' },
            {
              model: EmployeeStatusHistory,
              as: 'status_history',
              separate: true,
              order: [['change_date', 'DESC']]
            }
          ]
        }
      ]
    });

    if (!employee) {
      throw new CustomError('Employee not found', 404);
    }
    return employee;
  };

  const getEmployeeByCode = async (employee_code) => {
    const employee = await EmployeeMaster.findOne({
      where: { employee_code },
      include: [
        {
          model: EmployeeEmploymentDetails,
          as: 'employment_details',
          include: [
            { model: Department, as: 'department' },
            { model: Designation, as: 'designation' },
            { model: OfficeLocation, as: 'office_location' },
            { model: EmployeeRole, as: 'role' },
            {
              model: EmployeeStatusHistory,
              as: 'status_history',
              separate: true,
              order: [['change_date', 'DESC']]
            }
          ]
        }
      ]
    });

    if (!employee) {
      throw new CustomError('Employee not found with this employee code', 404);
    }
    return employee;
  };

  const getEmployeeByMobileNumber = async (employee_mobile_number) => {
    const employee = await EmployeeMaster.findOne({
      where: { employee_mobile_number },
      include: [
        {
          model: EmployeeEmploymentDetails,
          as: 'employment_details',
          include: [
            { model: Department, as: 'department' },
            { model: Designation, as: 'designation' },
            { model: OfficeLocation, as: 'office_location' },
            { model: EmployeeRole, as: 'role' },
            {
              model: EmployeeStatusHistory,
              as: 'status_history',
              separate: true,
              order: [['change_date', 'DESC']]
            }
          ]
        }
      ]
    });

    if (!employee) {
      throw new CustomError('Employee not found with this mobile number', 404);
    }
    return employee;
  };

  const deactivateEmployee = async (employee_id) => {
    const employee = await EmployeeMaster.findByPk(employee_id);
    if (!employee) {
      throw new CustomError('Employee not found', 404);
    }
    await employee.update({ is_active: false });
    return employee;
  };


  /**
   * ✨ ACTIVATE EMPLOYEE FUNCTION ✨
   * Only activates the employee (sets is_active = true and updates status to Active)
   * Does NOT touch probation-related fields
   * 
   * This function performs the following operations in a transaction:
   * 1. Sets is_active = true in EmployeeMaster
   * 2. Updates status from 'On_Progress' to 'Active' in EmployeeStatusHistory
   * 
   * @param {number} employee_id - The employee ID to activate
   * @returns {object} Updated employee with all employment details and relationships
   * @throws {CustomError} If employee or employment details not found
   */
  /**
 * ✨ ACTIVATE EMPLOYEE FUNCTION ✨
 * Activates the employee and sends welcome email with temporary password
 */
const activateEmployee = async (employee_id) => {
  const transaction = await EmployeeMaster.sequelize.transaction();

  try {
    // 1. Find the employee
    const employee = await EmployeeMaster.findByPk(employee_id, { transaction });
    if (!employee) {
      throw new CustomError('Employee not found', 404);
    }

    // 2. Find employment details
    const employmentDetails = await EmployeeEmploymentDetails.findOne({
      where: { employee_id },
      transaction
    });

    if (!employmentDetails) {
      throw new CustomError('Employment details not found for this employee', 404);
    }

    // 3. Check if already active
    if (employee.is_active) {
      throw new CustomError('Employee is already active', 400);
    }

    // 4. Get current date
    const currentDate = new Date();

    // ===================================================================
    // NEW: Generate temporary password BEFORE activating
    // ===================================================================
    const tempPassword = generateRandomPassword(); // Generate new password
    const hashedPassword = await hashPassword(tempPassword);
    
    // Update employee with new password and set active
    await employee.update({ 
      is_active: true,
      password: hashedPassword
    }, { transaction });
    // ===================================================================

    // 6. Update status history - change from On_Progress to Active
    const statusHistoryRecords = await EmployeeStatusHistory.findAll({
      where: { 
        employment_detail_id: employmentDetails.id,
        status: 'On_Progress'
      },
      order: [['change_date', 'DESC']],
      transaction
    });

    if (statusHistoryRecords.length > 0) {
      await statusHistoryRecords[0].update({
        status: 'Active',
        change_date: currentDate,
        reason: 'Employee activated',
        updated_by: null
      }, { transaction });
    } else {
      await EmployeeStatusHistory.create({
        employment_detail_id: employmentDetails.id,
        status: 'Active',
        change_date: currentDate,
        reason: 'Employee activated',
        updated_by: null
      }, { transaction });
    }

    // Commit transaction BEFORE sending email
    await transaction.commit();

    // ===================================================================
    // NEW: Send welcome email with temporary password AFTER activation
    // ===================================================================
    const fullName = `${employee.first_name} ${employee.middle_name || ''} ${employee.last_name}`.trim();
    
    const subject = 'Welcome to Cyber Instant HRMS Employee Portal - Account Activated';
    const text = `
Hello ${fullName},

Your employee account has been activated for Cyber Instant HRMS Employee Portal.

Your login credentials are:

Employee Code: ${employee.employee_code}
Email: ${employee.personal_email}
Temporary Password: ${tempPassword}

Please login and change your password immediately at your earliest convenience.

Thank you,
Cyber Instant HRMS Team
    `;

    try {
      await sendEmail(employee.personal_email, subject, text);
      console.log(`✅ Welcome email sent to ${employee.personal_email}`);
    } catch (err) {
      // Log error but don't fail the activation
      console.error("⚠️ Failed to send welcome email:", err.message);
      // You might want to store this failure in a notifications table
    }
    // ===================================================================

    // 7. Return updated employee with all details
    const updatedEmployee = await EmployeeMaster.findByPk(employee_id, {
      include: [
        {
          model: EmployeeEmploymentDetails,
          as: 'employment_details',
          include: [
            { model: Department, as: 'department' },
            { model: Designation, as: 'designation' },
            { model: OfficeLocation, as: 'office_location' },
            { model: EmployeeRole, as: 'role' },
            {
              model: EmployeeStatusHistory,
              as: 'status_history',
              separate: true,
              order: [['change_date', 'DESC']]
            }
          ]
        }
      ]
    });

    return updatedEmployee;

  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

  /**
   * ✨ CONFIRM PROBATION FUNCTION ✨
   * Only confirms probation period (updates probation-related fields)
   * Does NOT touch is_active or status history
   * 
   * This function performs the following operations in a transaction:
   * 1. Sets is_probation = false
   * 2. Sets is_confirmed_employee = true
   * 3. Sets confirmation_date = current date
   * 4. Sets probation_confirmation_status = 'Confirmed'
   * 
   * @param {number} employee_id - The employee ID to confirm probation
   * @returns {object} Updated employee with all employment details and relationships
   * @throws {CustomError} If employee or employment details not found
   */
  const confirmProbation = async (employee_id) => {
    const transaction = await EmployeeMaster.sequelize.transaction();

    try {
      // 1. Find the employee
      const employee = await EmployeeMaster.findByPk(employee_id, { transaction });
      if (!employee) {
        throw new CustomError('Employee not found', 404);
      }

      // 2. Find employment details
      const employmentDetails = await EmployeeEmploymentDetails.findOne({
        where: { employee_id },
        transaction
      });

      if (!employmentDetails) {
        throw new CustomError('Employment details not found for this employee', 404);
      }

      // 3. Check if already confirmed
      if (!employmentDetails.is_probation) {
        throw new CustomError('Employee is not on probation', 400);
      }

      if (employmentDetails.is_confirmed_employee) {
        throw new CustomError('Employee probation is already confirmed', 400);
      }

      // 4. Get current date for confirmation
      const currentDate = new Date();

      // 5. Update employment details - ONLY probation-related fields
      await employmentDetails.update({
        is_probation: false,
        is_confirmed_employee: true,
        confirmation_date: currentDate,
        probation_confirmation_status: 'Confirmed'
      }, { transaction });

      // Commit transaction
      await transaction.commit();

      // 6. Return updated employee with all details
      const updatedEmployee = await EmployeeMaster.findByPk(employee_id, {
        include: [
          {
            model: EmployeeEmploymentDetails,
            as: 'employment_details',
            include: [
              { model: Department, as: 'department' },
              { model: Designation, as: 'designation' },
              { model: OfficeLocation, as: 'office_location' },
              { model: EmployeeRole, as: 'role' },
              {
                model: EmployeeStatusHistory,
                as: 'status_history',
                separate: true,
                order: [['change_date', 'DESC']]
              }
            ]
          }
        ]
      });

      return updatedEmployee;

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  };


/**
 * Employee Login Verification
 */
const verifyEmployeeLogin = async (personal_email, password) => {
  try {
    if (!personal_email || !password) {
      throw new CustomError("Email and password are required", 400);
    }

    // Find employee by personal email
    const employee = await EmployeeMaster.findOne({ 
      where: { personal_email },
      include: [
        {
          model: EmployeeEmploymentDetails,
          as: 'employment_details'
        }
      ]
    });

    if (!employee) {
      throw new CustomError("Invalid email or password", 401);
    }

    console.log("Employee login attempt for:", personal_email);

    // Compare password using bcrypt
    const isPasswordValid = await comparePassword(password, employee.password);
    
    if (!isPasswordValid) {
      throw new CustomError("Invalid email or password", 401);
    }

    // Check if employee is active
    if (!employee.is_active) {
      throw new CustomError("Your account is not active. Please contact HR.", 403);
    }

    console.log("Employee login successful for:", personal_email);

    // Return employee without sensitive data
    const employeeData = employee.toJSON();
    delete employeeData.password;
    delete employeeData.masterpasskey;

    return employeeData;
  } catch (error) {
    console.log("Employee Login Error:", error.message);
    throw new CustomError(error.message || "Login failed", error.statusCode || 500);
  }
};

/**
 * Request OTP for Employee Password Reset
 */
const requestEmployeeOTP = async (personal_email) => {
  try {
    if (!personal_email) {
      throw new CustomError("Email is required.", 400);
    }

    const employee = await EmployeeMaster.findOne({ where: { personal_email } });
    if (!employee) {
      throw new CustomError("No employee is registered with this email address.", 401);
    }

    const otp = generateOTP();
    employeeOtpStore[personal_email] = { 
      otp, 
      expiresAt: Date.now() + 5 * 60 * 1000 
    }; // 5 minutes expiry

    const fullName = `${employee.first_name} ${employee.middle_name || ''} ${employee.last_name}`.trim();

    const subject = 'Password Reset OTP for Cyber Instant HRMS Employee Portal';
    const text = `
Hello ${fullName},

We received a request to reset the password for your Cyber Instant HRMS Employee Portal account.

Your One-Time Password (OTP) for password reset is: ${otp}

This OTP is valid for the next 5 minutes. Please do not share it with anyone.

If you did not request a password reset, please ignore this email.

Thank you,
Cyber Instant HRMS Team
    `;

    try {
      await sendEmail(personal_email, subject, text);
    } catch (err) {
      throw new CustomError("Failed to send OTP email. Please try again.", 500);
    }

    return `OTP has been sent successfully to the email: ${personal_email}.`;
  } catch (error) {
    throw new CustomError(error.message || "Failed to send OTP.", error.statusCode || 500);
  }
};

/**
 * Verify OTP for Employee
 */
const verifyEmployeeOTP = async (personal_email, otp) => {
  try {
    if (!personal_email || !otp) {
      throw new CustomError("Both email and OTP are required.", 400);
    }

    const record = employeeOtpStore[personal_email];
    if (!record) {
      throw new CustomError("OTP not found. Please request a new one.", 400);
    }
    if (record.expiresAt < Date.now()) {
      throw new CustomError("OTP has expired. Please request a new one.", 400);
    }
    if (record.otp != otp) {
      throw new CustomError("Invalid OTP. Please try again.", 400);
    }

    return `OTP has been successfully verified for the email: ${personal_email}.`;
  } catch (error) {
    throw new CustomError(error.message || "Failed to verify OTP.", error.statusCode || 500);
  }
};

/**
 * Change Employee Password
 */
const changeEmployeePassword = async (personal_email, newPassword, otp) => {
  try {
    if (!personal_email || !newPassword || !otp) {
      throw new CustomError("Email, OTP, and new password are all required.", 400);
    }

    const record = employeeOtpStore[personal_email];
    if (!record) {
      throw new CustomError("OTP not found. Please request a new one.", 400);
    }
    if (record.expiresAt < Date.now()) {
      throw new CustomError("OTP has expired. Please request a new one.", 400);
    }
    if (record.otp != otp) {
      throw new CustomError("Invalid OTP. Please try again.", 400);
    }

    const employee = await EmployeeMaster.findOne({ where: { personal_email } });
    if (!employee) {
      throw new CustomError("Employee not found with this email address.", 404);
    }

    // Hash new password using bcrypt
    employee.password = await hashPassword(newPassword);
    await employee.save();

    // Clear OTP from store
    delete employeeOtpStore[personal_email];

    return "Password has been changed successfully.";
  } catch (error) {
    throw new CustomError(error.message || "Failed to change password.", error.statusCode || 500);
  }
};

// Helper function for OTP generation
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000);
}

/**
 * Generate a random secure password
 */
function generateRandomPassword(length = 8) {
  let result = '';
  const digits = '0123456789';

  for (let i = 0; i < length; i++) {
    result += digits.charAt(Math.floor(Math.random() * digits.length));
  }

  return result;
}

// Email transporter configuration
const transporter = nodemailer.createTransport({
  host: 'smtpout.secureserver.net',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Send email function
async function sendEmail(email, subject, text) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: subject,
    text: text,
    html: `<p>${text.replace(/\n/g, '<br>')}</p>`
  };

  await transporter.sendMail(mailOptions);
}




  // Add these to module.exports
  module.exports = {
    addEmployee,
    updateEmployee,
    deleteEmployee,
    getAllEmployees,
    getEmployeeById,
    getEmployeeByCode, 
    getEmployeeByMobileNumber,
    deactivateEmployee,
    activateEmployee,      // ✅ Separated function
    confirmProbation,       // ✅ New function

    // NEW: Authentication functions
  verifyEmployeeLogin,
  requestEmployeeOTP,
  verifyEmployeeOTP,
  changeEmployeePassword
  };
 














































































































//   const EmployeeMaster = require('../models/EmployeeMaster');
//   const EmployeeEmploymentDetails = require('../models/EmployeeEmploymentDetails');
//   const EmployeeStatusHistory = require('../models/EmployeeStatusHistory');
//   const Department = require('../models/Department');
//   const Designation = require('../models/Designation');
//   const OfficeLocation = require('../models/OfficeLocation');
//   const EmployeeRole = require('../models/EmployeeRole');
//   const CustomError = require('../exceptions/CustomError');
//   const nodemailer = require('nodemailer');
//   const { hashPassword, comparePassword, generateAdminKey } = require("../utils/encryption");
//   const { Op } = require('sequelize');

  
// // In-memory OTP store for employees
// const employeeOtpStore = {};

//   const normalizeDate = (value) => {
//     if (!value) return null;                  // null, undefined, "", 0
//     const d = new Date(value);
//     return isNaN(d.getTime()) ? null : value; // if invalid → return null
//   };


//   const generateEmployeeCode = async (roleId, employeeId) => {
//     const role = await EmployeeRole.findByPk(roleId);
//     if (!role) {
//       throw new CustomError('Employee role not found', 404);
//     }

//     const paddedId = employeeId.toString().padStart(4, '0');
//     const rolePrefixes = {
//       'Employee': 'EMP',
//       'Manager': 'MAN',
//       'HR': 'HR',
//       'Finance': 'FIN',
//       'IT': 'IT',
//       'Admin': 'ADM'
//     };

//     const prefix = rolePrefixes[role.role_name] || 'EMP';
//     return `${prefix}${paddedId}`;
//   };

//   /**
//  * UPDATED addEmployee function with password hashing and email notification
//  * REPLACE the existing addEmployee function with this one
//  */
//   const addEmployee = async (employeeData, employmentData) => {
//     const transaction = await EmployeeMaster.sequelize.transaction();

//     try {
//       // Uniqueness checks
//       const existingByMobile = await EmployeeMaster.findOne({
//         where: { employee_mobile_number: employeeData.employee_mobile_number },
//         transaction
//       });
//       if (existingByMobile) {
//         throw new CustomError('Mobile number is already in use by another employee', 400);
//       }

//       if (employeeData.aadhaar_number) {
//         const existingByAadhaar = await EmployeeMaster.findOne({
//           where: { aadhaar_number: employeeData.aadhaar_number },
//           transaction
//         }); 
//         if (existingByAadhaar) {
//           throw new CustomError('Aadhaar number is already in use', 400);
//         }
//       }

//       if (employeeData.pan_number) {
//         const existingByPan = await EmployeeMaster.findOne({
//           where: { pan_number: employeeData.pan_number },
//           transaction
//         });
//         if (existingByPan) {
//           throw new CustomError('PAN number is already in use', 400);
//         }
//       }

//       if (employeeData.personal_email) {
//         const existingByEmail = await EmployeeMaster.findOne({
//           where: { personal_email: employeeData.personal_email },
//           transaction
//         });
//         if (existingByEmail) {
//           throw new CustomError('Personal email is already in use', 400);
//         }
//       }

//       if (employmentData?.official_email) {
//         const existingByOfficialEmail = await EmployeeEmploymentDetails.findOne({
//           where: { official_email: employmentData.official_email },
//           transaction
//         });
//         if (existingByOfficialEmail) {
//           throw new CustomError('Official email is already in use', 400);
//         }
//       }

//       // Validate foreign keys
//       if (employmentData.reporting_location) {
//         const locationExists = await OfficeLocation.findByPk(
//           employmentData.reporting_location,
//           { transaction }
//         );
//         if (!locationExists) {
//           throw new CustomError(
//             `Office location with ID ${employmentData.reporting_location} does not exist`,
//             400
//           );
//         }
//       }

//       if (employmentData.department_id) {
//         const departmentExists = await Department.findByPk(
//           employmentData.department_id,
//           { transaction }
//         );
//         if (!departmentExists) {
//           throw new CustomError(
//             `Department with ID ${employmentData.department_id} does not exist`,
//             400
//           );
//         }
//       }
 
//       if (employmentData.designation_id) {
//         const designationExists = await Designation.findByPk(
//           employmentData.designation_id,
//           { transaction }
//         );
//         if (!designationExists) {
//           throw new CustomError(
//             `Designation with ID ${employmentData.designation_id} does not exist`,
//             400
//           );
//         }
//       }

//       if (employmentData.role_id) {
//         const roleExists = await EmployeeRole.findByPk(
//           employmentData.role_id,
//           { transaction }
//         );
//         if (!roleExists) {
//           throw new CustomError(
//             `Employee role with ID ${employmentData.role_id} does not exist`,
//             400
//           );
//         }
//       }

//       // ===================================================================
//       // NEW: Generate masterpasskey and hash password
//       // ===================================================================
//       const employeeKey = generateAdminKey(); // Reusing admin key generator
//       employeeData.masterpasskey = employeeKey;

//       // Store temp password before hashing (to send in email)
//       const tempPassword = employeeData.password;
      
//       // Hash password using bcrypt
//       employeeData.password = await hashPassword(employeeData.password);
//       // ===================================================================

//       // Create employee with a temporary code and enforce is_active = false
//       const employee = await EmployeeMaster.create({
//         ...employeeData,
//         employee_code: 'TEMP',
//         is_active: false  // Enforce is_active as false for new employees
//       }, { transaction });

//       // Generate and set real employee code
//       const employeeCode = await generateEmployeeCode(employmentData.role_id, employee.employee_id);
//       await employee.update({ employee_code: employeeCode }, { transaction });

//       // Normalize dates before insert
//       employmentData.probation_start_date = normalizeDate(employmentData.probation_start_date);
//       employmentData.probation_end_date = normalizeDate(employmentData.probation_end_date);
//       employmentData.date_of_joining = normalizeDate(employmentData.date_of_joining);
//       employmentData.confirmation_date = normalizeDate(employmentData.confirmation_date);

//       // Create employment details
//       const employmentDetails = await EmployeeEmploymentDetails.create({
//         ...employmentData,
//         employee_id: employee.employee_id
//       }, { transaction });

//       // Create initial status history
//       const statusHistory = await EmployeeStatusHistory.create({
//         employment_detail_id: employmentDetails.id,
//         status: 'On_Progress',
//         change_date: new Date(),
//         reason: 'Initial employee creation',
//         updated_by: employeeData.created_by || null
//       }, { transaction });

//       // ===================================================================
//       // NEW: Send welcome email with temporary password
//       // ===================================================================
//       const fullName = `${employeeData.first_name} ${employeeData.middle_name || ''} ${employeeData.last_name}`.trim();
      
//       const subject = 'Welcome to Cyber Instant Employee Portal';
//       const text = `
//   Hello ${fullName},

//   Your employee account has been created for Cyber Instant Employee Portal.

//   Your login credentials are:

//   Employee Code: ${employeeCode}
//   Email: ${employeeData.personal_email}
//   Temporary Password: ${tempPassword}

//   Please login and change your password immediately at your earliest convenience.

//   Thank you,
//   Cyber Instant Team
//       `;

//       try {
//         await sendEmail(employeeData.personal_email, subject, text);
//       } catch (err) {
//         // Don't fail the transaction if email fails, but log it
//         console.error("Failed to send welcome email:", err);
//       }
//       // ===================================================================

//       await transaction.commit();

//       // Remove sensitive data before returning
//       const employeeReturn = employee.toJSON();
//       employeeReturn.masterpasskey = "";
//       delete employeeReturn.password;

//       return {
//         employee: employeeReturn,
//         employmentDetails,
//         statusHistory
//       };
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   };


//   /**
//    * Update existing employee (transactional)
//    * - Validates uniqueness on fields if changed
//    * - Updates EmployeeMaster and optionally EmployeeEmploymentDetails
//    * - Updates employee_code if role changed
//    */
//   const updateEmployee = async (employeeData, employmentData) => {
//     const transaction = await EmployeeMaster.sequelize.transaction();

//     try {
//       const employee = await EmployeeMaster.findByPk(employeeData.employee_id, { transaction });
//       if (!employee) {
//         throw new CustomError('Employee not found', 404);
//       }

//       // Mobile uniqueness
//       if (employeeData.employee_mobile_number && employeeData.employee_mobile_number !== employee.employee_mobile_number) {
//         const existingByMobile = await EmployeeMaster.findOne({
//           where: {
//             employee_mobile_number: employeeData.employee_mobile_number,
//             employee_id: { [Op.ne]: employeeData.employee_id }
//           },
//           transaction
//         });
//         if (existingByMobile) {
//           throw new CustomError('Mobile number is already in use by another employee', 400);
//         }
//       }

//       // Aadhaar uniqueness
//       if (employeeData.aadhaar_number && employeeData.aadhaar_number !== employee.aadhaar_number) {
//         const existingByAadhaar = await EmployeeMaster.findOne({
//           where: {
//             aadhaar_number: employeeData.aadhaar_number,
//             employee_id: { [Op.ne]: employeeData.employee_id }
//           },
//           transaction
//         });
//         if (existingByAadhaar) {
//           throw new CustomError('Aadhaar number is already in use', 400);
//         }
//       }

//       // PAN uniqueness
//       if (employeeData.pan_number && employeeData.pan_number !== employee.pan_number) {
//         const existingByPan = await EmployeeMaster.findOne({
//           where: {
//             pan_number: employeeData.pan_number,
//             employee_id: { [Op.ne]: employeeData.employee_id }
//           },
//           transaction
//         });
//         if (existingByPan) {
//           throw new CustomError('PAN number is already in use', 400);
//         }
//       }

//       // Personal email uniqueness
//       if (employeeData.personal_email && employeeData.personal_email !== employee.personal_email) {
//         const existingByEmail = await EmployeeMaster.findOne({
//           where: {
//             personal_email: employeeData.personal_email,
//             employee_id: { [Op.ne]: employeeData.employee_id }
//           },
//           transaction
//         });
//         if (existingByEmail) {
//           throw new CustomError('Personal email is already in use', 400);
//         }
//       }

//       // Update employee master data
//       await employee.update(employeeData, { transaction });

//       // Update employment details if provided
//       let employmentDetails = null;
//       if (employmentData) {
//         employmentDetails = await EmployeeEmploymentDetails.findOne({
//           where: { employee_id: employeeData.employee_id },
//           transaction
//         });

//         if (employmentDetails) {
//           // If role changed, generate new code and update employee_code
//           if (employmentData.role_id && employmentData.role_id !== employmentDetails.role_id) {
//             const newEmployeeCode = await generateEmployeeCode(employmentData.role_id, employee.employee_id);
//             await employee.update({ employee_code: newEmployeeCode }, { transaction });
//           }

//           // Normalize dates before update
//           employmentData.probation_start_date = normalizeDate(employmentData.probation_start_date);
//           employmentData.probation_end_date = normalizeDate(employmentData.probation_end_date);
//           employmentData.date_of_joining = normalizeDate(employmentData.date_of_joining);
//           employmentData.confirmation_date = normalizeDate(employmentData.confirmation_date);

//           await employmentDetails.update(employmentData, { transaction });

//         } else {
//           // If no employmentDetails found but employmentData provided, create it
//           employmentDetails = await EmployeeEmploymentDetails.create({
//             ...employmentData,
//             employee_id: employee.employee_id
//           }, { transaction });
//         }
//       }

//       await transaction.commit();

//       return {
//         employee,
//         employmentDetails
//       };
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   };





//   /**
//  * Delete employee with CASCADE deletion of all related records
//  * Deletes records from all child tables before deleting the main employee
//  * ✅ FIXED: Now properly deletes document files from disk
//  */
// const deleteEmployee = async (employee_id) => {
//   const transaction = await EmployeeMaster.sequelize.transaction();

//   try {
//     // Check if employee exists first
//     const employee = await EmployeeMaster.findByPk(employee_id, { transaction });
//     if (!employee) {
//       throw new CustomError('Employee not found', 404);
//     }

//     console.log(`\n${'='.repeat(70)}`);
//     console.log(`🗑️  DELETING EMPLOYEE: ${employee.first_name} ${employee.last_name} (ID: ${employee_id})`);
//     console.log(`${'='.repeat(70)}\n`);

//     // Find employment details (if any)
//     const employmentDetails = await EmployeeEmploymentDetails.findOne({
//       where: { employee_id },
//       transaction
//     });

//     if (employmentDetails) {
//       // Delete status history for the employment details
//       await EmployeeStatusHistory.destroy({
//         where: { employment_detail_id: employmentDetails.id },
//         transaction
//       });
//       console.log('✅ Deleted status history');
//     }

//     // Delete employment details
//     await EmployeeEmploymentDetails.destroy({
//       where: { employee_id },
//       transaction
//     });
//     console.log('✅ Deleted employment details');

//     // ========================================
//     // DELETE ALL CHILD TABLE RECORDS
//     // ========================================

//     // 1. ✅ FIXED: Delete Document Checklist AND FILES 
//     try {
//       console.log('\n📎 Deleting document checklist and files...');
        
//       // Import the service that handles file deletion
//       const { deleteDocumentChecklistByEmployeeId } = require('./employeeDocumentChecklist.service');
      
//       // This will delete both DB records AND physical files
//       const result = await deleteDocumentChecklistByEmployeeId(employee_id);
      
//       if (result.deleted) {
//         console.log(`✅ Document checklist and files deleted: ${result.message}`);
//       } else {
//         console.log(`ℹ️ ${result.message}`);
//       }
//     } catch (err) {
//       console.log('⚠️ No document checklist found or already deleted');
//     }

//     // 2. Delete Passport Details
//     try {
//       const EmployeePassportDetails = require('../models/EmployeePassportDetails');
//       await EmployeePassportDetails.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted passport details');
//     } catch (err) {
//       console.log('ℹ️ No passport details found');
//     }

//     // 3. Delete Prior Experience
//     try {
//       const EmployeePriorExperience = require('../models/EmployeePriorExperience');
//       await EmployeePriorExperience.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted prior experience');
//     } catch (err) {
//       console.log('ℹ️ No prior experience found');
//     }

//     // 4. Delete Skills
//     try {
//       const EmployeeSkills = require('../models/EmployeeSkills');
//       await EmployeeSkills.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted skills');
//     } catch (err) {
//       console.log('ℹ️ No skills found');
//     }

//     // 5. Delete Family Details
//     try {
//       const EmployeeFamilyDetails = require('../models/EmployeeFamilyDetails');
//       await EmployeeFamilyDetails.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted family details');
//     } catch (err) {
//       console.log('ℹ️ No family details found');
//     }

//     // 6. Delete Insurance Details
//     try {
//       const EmployeeInsuranceDetails = require('../models/EmployeeInsuranceDetails');
//       await EmployeeInsuranceDetails.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted insurance details');
//     } catch (err) {
//       console.log('ℹ️ No insurance details found');
//     }

//     // 7. Delete Children Details
//     try {
//       const EmployeeChildrenDetails = require('../models/EmployeeChildrenDetails');
//       await EmployeeChildrenDetails.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted children details');
//     } catch (err) {
//       console.log('ℹ️ No children details found');
//     }

//     // 8. Delete Bank Account Details
//     try {
//       const EmployeeBankAccountDetails = require('../models/EmployeeBankAccountDetails');
//       await EmployeeBankAccountDetails.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted bank account details');
//     } catch (err) {
//       console.log('ℹ️ No bank account details found');
//     }

//     // 9. Delete References
//     try {
//       const EmployeeReferences = require('../models/EmployeeReferences');
//       await EmployeeReferences.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted references');
//     } catch (err) {
//       console.log('ℹ️ No references found');
//     }

//     // ========================================
//     // FINALLY DELETE THE EMPLOYEE
//     // ========================================

//     const deletedCount = await EmployeeMaster.destroy({
//       where: { employee_id },
//       transaction
//     });

//     if (deletedCount === 0) {
//       throw new CustomError('Employee not found', 404);
//     }

//     console.log('\n✅ Employee master record deleted');

//     await transaction.commit();
    
//     console.log(`\n${'='.repeat(70)}`);
//     console.log('✅ EMPLOYEE DELETION COMPLETED SUCCESSFULLY');
//     console.log(`${'='.repeat(70)}\n`);
    
//     return { 
//       success: true,
//       deletedCount,
//       message: 'Employee and all related records (including files) deleted successfully'
//     };

//   } catch (error) {
//     await transaction.rollback();
//     console.error('\n❌ Error during employee deletion:', error.message);
//     throw error;
//   }
// };


//   /**
//    * Get all employees with employment details and related lookups
//    */
//   const getAllEmployees = async () => {
//     return await EmployeeMaster.findAll({
//       // where: { is_active: true },
//       include: [
//         {
//           model: EmployeeEmploymentDetails,
//           as: 'employment_details',
//           include: [
//             { model: Department, as: 'department' },
//             { model: Designation, as: 'designation' },
//             { model: OfficeLocation, as: 'office_location' },
//             { model: EmployeeRole, as: 'role' },
//             {
//               model: EmployeeStatusHistory,
//               as: 'status_history',
//               separate: true,
//               order: [['change_date', 'DESC']]
//             }
//           ]
//         }
//       ],
//       order: [['employee_code', 'ASC']]
//     });
//   };

//   /**
//    * Get a single employee by PK with nested includes
//    */
//   const getEmployeeById = async (employee_id) => {
//     const employee = await EmployeeMaster.findByPk(employee_id, {
//       include: [
//         {
//           model: EmployeeEmploymentDetails,
//           as: 'employment_details',
//           include: [
//             { model: Department, as: 'department' },
//             { model: Designation, as: 'designation' },
//             { model: OfficeLocation, as: 'office_location' },
//             { model: EmployeeRole, as: 'role' },
//             {
//               model: EmployeeStatusHistory,
//               as: 'status_history',
//               separate: true,
//               order: [['change_date', 'DESC']]
//             }
//           ]
//         }
//       ]
//     });

//     if (!employee) {
//       throw new CustomError('Employee not found', 404);
//     }
//     return employee;
//   };

//   const getEmployeeByCode = async (employee_code) => {
//     const employee = await EmployeeMaster.findOne({
//       where: { employee_code },
//       include: [
//         {
//           model: EmployeeEmploymentDetails,
//           as: 'employment_details',
//           include: [
//             { model: Department, as: 'department' },
//             { model: Designation, as: 'designation' },
//             { model: OfficeLocation, as: 'office_location' },
//             { model: EmployeeRole, as: 'role' },
//             {
//               model: EmployeeStatusHistory,
//               as: 'status_history',
//               separate: true,
//               order: [['change_date', 'DESC']]
//             }
//           ]
//         }
//       ]
//     });

//     if (!employee) {
//       throw new CustomError('Employee not found with this employee code', 404);
//     }
//     return employee;
//   };

//   const getEmployeeByMobileNumber = async (employee_mobile_number) => {
//     const employee = await EmployeeMaster.findOne({
//       where: { employee_mobile_number },
//       include: [
//         {
//           model: EmployeeEmploymentDetails,
//           as: 'employment_details',
//           include: [
//             { model: Department, as: 'department' },
//             { model: Designation, as: 'designation' },
//             { model: OfficeLocation, as: 'office_location' },
//             { model: EmployeeRole, as: 'role' },
//             {
//               model: EmployeeStatusHistory,
//               as: 'status_history',
//               separate: true,
//               order: [['change_date', 'DESC']]
//             }
//           ]
//         }
//       ]
//     });

//     if (!employee) {
//       throw new CustomError('Employee not found with this mobile number', 404);
//     }
//     return employee;
//   };

//   const deactivateEmployee = async (employee_id) => {
//     const employee = await EmployeeMaster.findByPk(employee_id);
//     if (!employee) {
//       throw new CustomError('Employee not found', 404);
//     }
//     await employee.update({ is_active: false });
//     return employee;
//   };


//   /**
//    * ✨ ACTIVATE EMPLOYEE FUNCTION ✨
//    * Only activates the employee (sets is_active = true and updates status to Active)
//    * Does NOT touch probation-related fields
//    * 
//    * This function performs the following operations in a transaction:
//    * 1. Sets is_active = true in EmployeeMaster
//    * 2. Updates status from 'On_Progress' to 'Active' in EmployeeStatusHistory
//    * 
//    * @param {number} employee_id - The employee ID to activate
//    * @returns {object} Updated employee with all employment details and relationships
//    * @throws {CustomError} If employee or employment details not found
//    */
//   const activateEmployee = async (employee_id) => {
//     const transaction = await EmployeeMaster.sequelize.transaction();

//     try {
//       // 1. Find the employee
//       const employee = await EmployeeMaster.findByPk(employee_id, { transaction });
//       if (!employee) {
//         throw new CustomError('Employee not found', 404);
//       }

//       // 2. Find employment details
//       const employmentDetails = await EmployeeEmploymentDetails.findOne({
//         where: { employee_id },
//         transaction
//       });

//       if (!employmentDetails) {
//         throw new CustomError('Employment details not found for this employee', 404);
//       }

//       // 3. Check if already active
//       if (employee.is_active) {
//         throw new CustomError('Employee is already active', 400);
//       }

//       // 4. Get current date
//       const currentDate = new Date();

//       // 5. Update employee master - set active
//       await employee.update({ 
//         is_active: true 
//       }, { transaction });

//       // 6. Update status history - change from On_Progress to Active
//       const statusHistoryRecords = await EmployeeStatusHistory.findAll({
//         where: { 
//           employment_detail_id: employmentDetails.id,
//           status: 'On_Progress'
//         },
//         order: [['change_date', 'DESC']],
//         transaction
//       });

//       if (statusHistoryRecords.length > 0) {
//         // Update the most recent On_Progress record to Active
//         await statusHistoryRecords[0].update({
//           status: 'Active',
//           change_date: currentDate,
//           reason: 'Employee activated',
//           updated_by: null
//         }, { transaction });
//       } else {
//         // If no On_Progress record exists, create a new Active record
//         await EmployeeStatusHistory.create({
//           employment_detail_id: employmentDetails.id,
//           status: 'Active',
//           change_date: currentDate,
//           reason: 'Employee activated',
//           updated_by: null
//         }, { transaction });
//       }

//       // Commit transaction
//       await transaction.commit();

//       // 7. Return updated employee with all details
//       const updatedEmployee = await EmployeeMaster.findByPk(employee_id, {
//         include: [
//           {
//             model: EmployeeEmploymentDetails,
//             as: 'employment_details',
//             include: [
//               { model: Department, as: 'department' },
//               { model: Designation, as: 'designation' },
//               { model: OfficeLocation, as: 'office_location' },
//               { model: EmployeeRole, as: 'role' },
//               {
//                 model: EmployeeStatusHistory,
//                 as: 'status_history',
//                 separate: true,
//                 order: [['change_date', 'DESC']]
//               }
//             ]
//           }
//         ]
//       });

//       return updatedEmployee;

//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   };

//   /**
//    * ✨ CONFIRM PROBATION FUNCTION ✨
//    * Only confirms probation period (updates probation-related fields)
//    * Does NOT touch is_active or status history
//    * 
//    * This function performs the following operations in a transaction:
//    * 1. Sets is_probation = false
//    * 2. Sets is_confirmed_employee = true
//    * 3. Sets confirmation_date = current date
//    * 4. Sets probation_confirmation_status = 'Confirmed'
//    * 
//    * @param {number} employee_id - The employee ID to confirm probation
//    * @returns {object} Updated employee with all employment details and relationships
//    * @throws {CustomError} If employee or employment details not found
//    */
//   const confirmProbation = async (employee_id) => {
//     const transaction = await EmployeeMaster.sequelize.transaction();

//     try {
//       // 1. Find the employee
//       const employee = await EmployeeMaster.findByPk(employee_id, { transaction });
//       if (!employee) {
//         throw new CustomError('Employee not found', 404);
//       }

//       // 2. Find employment details
//       const employmentDetails = await EmployeeEmploymentDetails.findOne({
//         where: { employee_id },
//         transaction
//       });

//       if (!employmentDetails) {
//         throw new CustomError('Employment details not found for this employee', 404);
//       }

//       // 3. Check if already confirmed
//       if (!employmentDetails.is_probation) {
//         throw new CustomError('Employee is not on probation', 400);
//       }

//       if (employmentDetails.is_confirmed_employee) {
//         throw new CustomError('Employee probation is already confirmed', 400);
//       }

//       // 4. Get current date for confirmation
//       const currentDate = new Date();

//       // 5. Update employment details - ONLY probation-related fields
//       await employmentDetails.update({
//         is_probation: false,
//         is_confirmed_employee: true,
//         confirmation_date: currentDate,
//         probation_confirmation_status: 'Confirmed'
//       }, { transaction });

//       // Commit transaction
//       await transaction.commit();

//       // 6. Return updated employee with all details
//       const updatedEmployee = await EmployeeMaster.findByPk(employee_id, {
//         include: [
//           {
//             model: EmployeeEmploymentDetails,
//             as: 'employment_details',
//             include: [
//               { model: Department, as: 'department' },
//               { model: Designation, as: 'designation' },
//               { model: OfficeLocation, as: 'office_location' },
//               { model: EmployeeRole, as: 'role' },
//               {
//                 model: EmployeeStatusHistory,
//                 as: 'status_history',
//                 separate: true,
//                 order: [['change_date', 'DESC']]
//               }
//             ]
//           }
//         ]
//       });

//       return updatedEmployee;

//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   };


// /**
//  * Employee Login Verification
//  */
// const verifyEmployeeLogin = async (personal_email, password) => {
//   try {
//     if (!personal_email || !password) {
//       throw new CustomError("Email and password are required", 400);
//     }

//     // Find employee by personal email
//     const employee = await EmployeeMaster.findOne({ 
//       where: { personal_email },
//       include: [
//         {
//           model: EmployeeEmploymentDetails,
//           as: 'employment_details'
//         }
//       ]
//     });

//     if (!employee) {
//       throw new CustomError("Invalid email or password", 401);
//     }

//     console.log("Employee login attempt for:", personal_email);

//     // Compare password using bcrypt
//     const isPasswordValid = await comparePassword(password, employee.password);
    
//     if (!isPasswordValid) {
//       throw new CustomError("Invalid email or password", 401);
//     }

//     // Check if employee is active
//     if (!employee.is_active) {
//       throw new CustomError("Your account is not active. Please contact HR.", 403);
//     }

//     console.log("Employee login successful for:", personal_email);

//     // Return employee without sensitive data
//     const employeeData = employee.toJSON();
//     delete employeeData.password;
//     delete employeeData.masterpasskey;

//     return employeeData;
//   } catch (error) {
//     console.log("Employee Login Error:", error.message);
//     throw new CustomError(error.message || "Login failed", error.statusCode || 500);
//   }
// };

// /**
//  * Request OTP for Employee Password Reset
//  */
// const requestEmployeeOTP = async (personal_email) => {
//   try {
//     if (!personal_email) {
//       throw new CustomError("Email is required.", 400);
//     }

//     const employee = await EmployeeMaster.findOne({ where: { personal_email } });
//     if (!employee) {
//       throw new CustomError("No employee is registered with this email address.", 401);
//     }

//     const otp = generateOTP();
//     employeeOtpStore[personal_email] = { 
//       otp, 
//       expiresAt: Date.now() + 5 * 60 * 1000 
//     }; // 5 minutes expiry

//     const fullName = `${employee.first_name} ${employee.middle_name || ''} ${employee.last_name}`.trim();

//     const subject = 'Password Reset OTP for Cyber Instant HRMS Employee Portal';
//     const text = `
// Hello ${fullName},

// We received a request to reset the password for your Cyber Instant HRMS Employee Portal account.

// Your One-Time Password (OTP) for password reset is: ${otp}

// This OTP is valid for the next 5 minutes. Please do not share it with anyone.

// If you did not request a password reset, please ignore this email.

// Thank you,
// Cyber Instant HRMS Team
//     `;

//     try {
//       await sendEmail(personal_email, subject, text);
//     } catch (err) {
//       throw new CustomError("Failed to send OTP email. Please try again.", 500);
//     }

//     return `OTP has been sent successfully to the email: ${personal_email}.`;
//   } catch (error) {
//     throw new CustomError(error.message || "Failed to send OTP.", error.statusCode || 500);
//   }
// };

// /**
//  * Verify OTP for Employee
//  */
// const verifyEmployeeOTP = async (personal_email, otp) => {
//   try {
//     if (!personal_email || !otp) {
//       throw new CustomError("Both email and OTP are required.", 400);
//     }

//     const record = employeeOtpStore[personal_email];
//     if (!record) {
//       throw new CustomError("OTP not found. Please request a new one.", 400);
//     }
//     if (record.expiresAt < Date.now()) {
//       throw new CustomError("OTP has expired. Please request a new one.", 400);
//     }
//     if (record.otp != otp) {
//       throw new CustomError("Invalid OTP. Please try again.", 400);
//     }

//     return `OTP has been successfully verified for the email: ${personal_email}.`;
//   } catch (error) {
//     throw new CustomError(error.message || "Failed to verify OTP.", error.statusCode || 500);
//   }
// };

// /**
//  * Change Employee Password
//  */
// const changeEmployeePassword = async (personal_email, newPassword, otp) => {
//   try {
//     if (!personal_email || !newPassword || !otp) {
//       throw new CustomError("Email, OTP, and new password are all required.", 400);
//     }

//     const record = employeeOtpStore[personal_email];
//     if (!record) {
//       throw new CustomError("OTP not found. Please request a new one.", 400);
//     }
//     if (record.expiresAt < Date.now()) {
//       throw new CustomError("OTP has expired. Please request a new one.", 400);
//     }
//     if (record.otp != otp) {
//       throw new CustomError("Invalid OTP. Please try again.", 400);
//     }

//     const employee = await EmployeeMaster.findOne({ where: { personal_email } });
//     if (!employee) {
//       throw new CustomError("Employee not found with this email address.", 404);
//     }

//     // Hash new password using bcrypt
//     employee.password = await hashPassword(newPassword);
//     await employee.save();

//     // Clear OTP from store
//     delete employeeOtpStore[personal_email];

//     return "Password has been changed successfully.";
//   } catch (error) {
//     throw new CustomError(error.message || "Failed to change password.", error.statusCode || 500);
//   }
// };

// // Helper function for OTP generation
// function generateOTP() {
//   return Math.floor(100000 + Math.random() * 900000);
// }

// // Email transporter configuration
// const transporter = nodemailer.createTransport({
//   host: 'smtpout.secureserver.net',
//   port: 465,
//   secure: true,
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS,
//   },
// });

// // Send email function
// async function sendEmail(email, subject, text) {
//   const mailOptions = {
//     from: process.env.EMAIL_USER,
//     to: email,
//     subject: subject,
//     text: text,
//     html: `<p>${text.replace(/\n/g, '<br>')}</p>`
//   };

//   await transporter.sendMail(mailOptions);
// }




//   // Add these to module.exports
//   module.exports = {
//     addEmployee,
//     updateEmployee,
//     deleteEmployee,
//     getAllEmployees,
//     getEmployeeById,
//     getEmployeeByCode, 
//     getEmployeeByMobileNumber,
//     deactivateEmployee,
//     activateEmployee,      // ✅ Separated function
//     confirmProbation,       // ✅ New function

//     // NEW: Authentication functions
//   verifyEmployeeLogin,
//   requestEmployeeOTP,
//   verifyEmployeeOTP,
//   changeEmployeePassword
//   };
 















































































































//   const EmployeeMaster = require('../models/EmployeeMaster');
//   const EmployeeEmploymentDetails = require('../models/EmployeeEmploymentDetails');
//   const EmployeeStatusHistory = require('../models/EmployeeStatusHistory');
//   const Department = require('../models/Department');
//   const Designation = require('../models/Designation');
//   const OfficeLocation = require('../models/OfficeLocation');
//   const EmployeeRole = require('../models/EmployeeRole');
//   const CustomError = require('../exceptions/CustomError');
//   const { Op } = require('sequelize');

  

//   const normalizeDate = (value) => {
//     if (!value) return null;                  // null, undefined, "", 0
//     const d = new Date(value);
//     return isNaN(d.getTime()) ? null : value; // if invalid → return null
//   };


//   const generateEmployeeCode = async (roleId, employeeId) => {
//     const role = await EmployeeRole.findByPk(roleId);
//     if (!role) {
//       throw new CustomError('Employee role not found', 404);
//     }

//     const paddedId = employeeId.toString().padStart(4, '0');
//     const rolePrefixes = {
//       'Employee': 'EMP',
//       'Manager': 'MAN',
//       'HR': 'HR',
//       'Finance': 'FIN',
//       'IT': 'IT',
//       'Admin': 'ADM'
//     };

//     const prefix = rolePrefixes[role.role_name] || 'EMP';
//     return `${prefix}${paddedId}`;
//   };

//   const addEmployee = async (employeeData, employmentData) => {
//     const transaction = await EmployeeMaster.sequelize.transaction();

//     try {
//       // Uniqueness checks
//       const existingByMobile = await EmployeeMaster.findOne({
//         where: { employee_mobile_number: employeeData.employee_mobile_number },
//         transaction
//       });
//       if (existingByMobile) {
//         throw new CustomError('Mobile number is already in use by another employee', 400);
//       }

//       if (employeeData.aadhaar_number) {
//         const existingByAadhaar = await EmployeeMaster.findOne({
//           where: { aadhaar_number: employeeData.aadhaar_number },
//           transaction
//         }); 
//         if (existingByAadhaar) {
//           throw new CustomError('Aadhaar number is already in use', 400);
//         }
//       }

//       if (employeeData.pan_number) {
//         const existingByPan = await EmployeeMaster.findOne({
//           where: { pan_number: employeeData.pan_number },
//           transaction
//         });
//         if (existingByPan) {
//           throw new CustomError('PAN number is already in use', 400);
//         }
//       }

//       if (employeeData.personal_email) {
//         const existingByEmail = await EmployeeMaster.findOne({
//           where: { personal_email: employeeData.personal_email },
//           transaction
//         });
//         if (existingByEmail) {
//           throw new CustomError('Personal email is already in use', 400);
//         }
//       }

//       if (employmentData?.official_email) {
//         const existingByOfficialEmail = await EmployeeEmploymentDetails.findOne({
//           where: { official_email: employmentData.official_email },
//           transaction
//         });
//         if (existingByOfficialEmail) {
//           throw new CustomError('Official email is already in use', 400);
//         }
//       }


//       // Validate reporting_location exists
//       if (employmentData.reporting_location) {
//         const locationExists = await OfficeLocation.findByPk(
//           employmentData.reporting_location,
//           { transaction }
//         );
//         if (!locationExists) {
//           throw new CustomError(
//             `Office location with ID ${employmentData.reporting_location} does not exist`,
//             400
//           );
//         }
//       }

//       // Validate department exists
//       if (employmentData.department_id) {
//         const departmentExists = await Department.findByPk(
//           employmentData.department_id,
//           { transaction }
//         );
//         if (!departmentExists) {
//           throw new CustomError(
//             `Department with ID ${employmentData.department_id} does not exist`,
//             400
//           );
//         }
//       }

//       // Validate designation exists
//       if (employmentData.designation_id) {
//         const designationExists = await Designation.findByPk(
//           employmentData.designation_id,
//           { transaction }
//         );
//         if (!designationExists) {
//           throw new CustomError(
//             `Designation with ID ${employmentData.designation_id} does not exist`,
//             400
//           );
//         }
//       }

//       // Validate role exists
//       if (employmentData.role_id) {
//         const roleExists = await EmployeeRole.findByPk(
//           employmentData.role_id,
//           { transaction }
//         );
//         if (!roleExists) {
//           throw new CustomError(
//             `Employee role with ID ${employmentData.role_id} does not exist`,
//             400
//           );
//         }
//       }
      

//       // Create employee with a temporary code and enforce is_active = false
//       const employee = await EmployeeMaster.create({
//         ...employeeData,
//         employee_code: 'TEMP',
//         is_active: false  // Enforce is_active as false for new employees
//       }, { transaction });

//       // Generate and set real employee code
//       const employeeCode = await generateEmployeeCode(employmentData.role_id, employee.employee_id);
//       await employee.update({ employee_code: employeeCode }, { transaction });

//       // Normalize dates before insert
//       employmentData.probation_start_date = normalizeDate(employmentData.probation_start_date);
//       employmentData.probation_end_date = normalizeDate(employmentData.probation_end_date);
//       employmentData.date_of_joining = normalizeDate(employmentData.date_of_joining);
//       employmentData.confirmation_date = normalizeDate(employmentData.confirmation_date);

//       // Create employment details
//       const employmentDetails = await EmployeeEmploymentDetails.create({
//         ...employmentData,
//         employee_id: employee.employee_id
//       }, { transaction });

//       // Create initial status history
//       const statusHistory = await EmployeeStatusHistory.create({
//         employment_detail_id: employmentDetails.id,
//         status: 'On_Progress',
//         change_date: new Date(),
//         reason: 'Initial employee creation',
//         updated_by: employeeData.created_by || null
//       }, { transaction });

//       await transaction.commit();

//       return {
//         employee,
//         employmentDetails,
//         statusHistory
//       };
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   };

//   /**
//    * Update existing employee (transactional)
//    * - Validates uniqueness on fields if changed
//    * - Updates EmployeeMaster and optionally EmployeeEmploymentDetails
//    * - Updates employee_code if role changed
//    */
//   const updateEmployee = async (employeeData, employmentData) => {
//     const transaction = await EmployeeMaster.sequelize.transaction();

//     try {
//       const employee = await EmployeeMaster.findByPk(employeeData.employee_id, { transaction });
//       if (!employee) {
//         throw new CustomError('Employee not found', 404);
//       }

//       // Mobile uniqueness
//       if (employeeData.employee_mobile_number && employeeData.employee_mobile_number !== employee.employee_mobile_number) {
//         const existingByMobile = await EmployeeMaster.findOne({
//           where: {
//             employee_mobile_number: employeeData.employee_mobile_number,
//             employee_id: { [Op.ne]: employeeData.employee_id }
//           },
//           transaction
//         });
//         if (existingByMobile) {
//           throw new CustomError('Mobile number is already in use by another employee', 400);
//         }
//       }

//       // Aadhaar uniqueness
//       if (employeeData.aadhaar_number && employeeData.aadhaar_number !== employee.aadhaar_number) {
//         const existingByAadhaar = await EmployeeMaster.findOne({
//           where: {
//             aadhaar_number: employeeData.aadhaar_number,
//             employee_id: { [Op.ne]: employeeData.employee_id }
//           },
//           transaction
//         });
//         if (existingByAadhaar) {
//           throw new CustomError('Aadhaar number is already in use', 400);
//         }
//       }

//       // PAN uniqueness
//       if (employeeData.pan_number && employeeData.pan_number !== employee.pan_number) {
//         const existingByPan = await EmployeeMaster.findOne({
//           where: {
//             pan_number: employeeData.pan_number,
//             employee_id: { [Op.ne]: employeeData.employee_id }
//           },
//           transaction
//         });
//         if (existingByPan) {
//           throw new CustomError('PAN number is already in use', 400);
//         }
//       }

//       // Personal email uniqueness
//       if (employeeData.personal_email && employeeData.personal_email !== employee.personal_email) {
//         const existingByEmail = await EmployeeMaster.findOne({
//           where: {
//             personal_email: employeeData.personal_email,
//             employee_id: { [Op.ne]: employeeData.employee_id }
//           },
//           transaction
//         });
//         if (existingByEmail) {
//           throw new CustomError('Personal email is already in use', 400);
//         }
//       }

//       // Update employee master data
//       await employee.update(employeeData, { transaction });

//       // Update employment details if provided
//       let employmentDetails = null;
//       if (employmentData) {
//         employmentDetails = await EmployeeEmploymentDetails.findOne({
//           where: { employee_id: employeeData.employee_id },
//           transaction
//         });

//         if (employmentDetails) {
//           // If role changed, generate new code and update employee_code
//           if (employmentData.role_id && employmentData.role_id !== employmentDetails.role_id) {
//             const newEmployeeCode = await generateEmployeeCode(employmentData.role_id, employee.employee_id);
//             await employee.update({ employee_code: newEmployeeCode }, { transaction });
//           }

//           // Normalize dates before update
//           employmentData.probation_start_date = normalizeDate(employmentData.probation_start_date);
//           employmentData.probation_end_date = normalizeDate(employmentData.probation_end_date);
//           employmentData.date_of_joining = normalizeDate(employmentData.date_of_joining);
//           employmentData.confirmation_date = normalizeDate(employmentData.confirmation_date);

//           await employmentDetails.update(employmentData, { transaction });

//         } else {
//           // If no employmentDetails found but employmentData provided, create it
//           employmentDetails = await EmployeeEmploymentDetails.create({
//             ...employmentData,
//             employee_id: employee.employee_id
//           }, { transaction });
//         }
//       }

//       await transaction.commit();

//       return {
//         employee,
//         employmentDetails
//       };
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   };





//   /**
//  * Delete employee with CASCADE deletion of all related records
//  * Deletes records from all child tables before deleting the main employee
//  * ✅ FIXED: Now properly deletes document files from disk
//  */
// const deleteEmployee = async (employee_id) => {
//   const transaction = await EmployeeMaster.sequelize.transaction();

//   try {
//     // Check if employee exists first
//     const employee = await EmployeeMaster.findByPk(employee_id, { transaction });
//     if (!employee) {
//       throw new CustomError('Employee not found', 404);
//     }

//     console.log(`\n${'='.repeat(70)}`);
//     console.log(`🗑️  DELETING EMPLOYEE: ${employee.first_name} ${employee.last_name} (ID: ${employee_id})`);
//     console.log(`${'='.repeat(70)}\n`);

//     // Find employment details (if any)
//     const employmentDetails = await EmployeeEmploymentDetails.findOne({
//       where: { employee_id },
//       transaction
//     });

//     if (employmentDetails) {
//       // Delete status history for the employment details
//       await EmployeeStatusHistory.destroy({
//         where: { employment_detail_id: employmentDetails.id },
//         transaction
//       });
//       console.log('✅ Deleted status history');
//     }

//     // Delete employment details
//     await EmployeeEmploymentDetails.destroy({
//       where: { employee_id },
//       transaction
//     });
//     console.log('✅ Deleted employment details');

//     // ========================================
//     // DELETE ALL CHILD TABLE RECORDS
//     // ========================================

//     // 1. ✅ FIXED: Delete Document Checklist AND FILES 
//     try {
//       console.log('\n📎 Deleting document checklist and files...');
        
//       // Import the service that handles file deletion
//       const { deleteDocumentChecklistByEmployeeId } = require('./employeeDocumentChecklist.service');
      
//       // This will delete both DB records AND physical files
//       const result = await deleteDocumentChecklistByEmployeeId(employee_id);
      
//       if (result.deleted) {
//         console.log(`✅ Document checklist and files deleted: ${result.message}`);
//       } else {
//         console.log(`ℹ️ ${result.message}`);
//       }
//     } catch (err) {
//       console.log('⚠️ No document checklist found or already deleted');
//     }

//     // 2. Delete Passport Details
//     try {
//       const EmployeePassportDetails = require('../models/EmployeePassportDetails');
//       await EmployeePassportDetails.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted passport details');
//     } catch (err) {
//       console.log('ℹ️ No passport details found');
//     }

//     // 3. Delete Prior Experience
//     try {
//       const EmployeePriorExperience = require('../models/EmployeePriorExperience');
//       await EmployeePriorExperience.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted prior experience');
//     } catch (err) {
//       console.log('ℹ️ No prior experience found');
//     }

//     // 4. Delete Skills
//     try {
//       const EmployeeSkills = require('../models/EmployeeSkills');
//       await EmployeeSkills.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted skills');
//     } catch (err) {
//       console.log('ℹ️ No skills found');
//     }

//     // 5. Delete Family Details
//     try {
//       const EmployeeFamilyDetails = require('../models/EmployeeFamilyDetails');
//       await EmployeeFamilyDetails.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted family details');
//     } catch (err) {
//       console.log('ℹ️ No family details found');
//     }

//     // 6. Delete Insurance Details
//     try {
//       const EmployeeInsuranceDetails = require('../models/EmployeeInsuranceDetails');
//       await EmployeeInsuranceDetails.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted insurance details');
//     } catch (err) {
//       console.log('ℹ️ No insurance details found');
//     }

//     // 7. Delete Children Details
//     try {
//       const EmployeeChildrenDetails = require('../models/EmployeeChildrenDetails');
//       await EmployeeChildrenDetails.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted children details');
//     } catch (err) {
//       console.log('ℹ️ No children details found');
//     }

//     // 8. Delete Bank Account Details
//     try {
//       const EmployeeBankAccountDetails = require('../models/EmployeeBankAccountDetails');
//       await EmployeeBankAccountDetails.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted bank account details');
//     } catch (err) {
//       console.log('ℹ️ No bank account details found');
//     }

//     // 9. Delete References
//     try {
//       const EmployeeReferences = require('../models/EmployeeReferences');
//       await EmployeeReferences.destroy({
//         where: { employee_id },
//         transaction
//       });
//       console.log('✅ Deleted references');
//     } catch (err) {
//       console.log('ℹ️ No references found');
//     }

//     // ========================================
//     // FINALLY DELETE THE EMPLOYEE
//     // ========================================

//     const deletedCount = await EmployeeMaster.destroy({
//       where: { employee_id },
//       transaction
//     });

//     if (deletedCount === 0) {
//       throw new CustomError('Employee not found', 404);
//     }

//     console.log('\n✅ Employee master record deleted');

//     await transaction.commit();
    
//     console.log(`\n${'='.repeat(70)}`);
//     console.log('✅ EMPLOYEE DELETION COMPLETED SUCCESSFULLY');
//     console.log(`${'='.repeat(70)}\n`);
    
//     return { 
//       success: true,
//       deletedCount,
//       message: 'Employee and all related records (including files) deleted successfully'
//     };

//   } catch (error) {
//     await transaction.rollback();
//     console.error('\n❌ Error during employee deletion:', error.message);
//     throw error;
//   }
// };


//   /**
//    * Get all employees with employment details and related lookups
//    */
//   const getAllEmployees = async () => {
//     return await EmployeeMaster.findAll({
//       // where: { is_active: true },
//       include: [
//         {
//           model: EmployeeEmploymentDetails,
//           as: 'employment_details',
//           include: [
//             { model: Department, as: 'department' },
//             { model: Designation, as: 'designation' },
//             { model: OfficeLocation, as: 'office_location' },
//             { model: EmployeeRole, as: 'role' },
//             {
//               model: EmployeeStatusHistory,
//               as: 'status_history',
//               separate: true,
//               order: [['change_date', 'DESC']]
//             }
//           ]
//         }
//       ],
//       order: [['employee_code', 'ASC']]
//     });
//   };

//   /**
//    * Get a single employee by PK with nested includes
//    */
//   const getEmployeeById = async (employee_id) => {
//     const employee = await EmployeeMaster.findByPk(employee_id, {
//       include: [
//         {
//           model: EmployeeEmploymentDetails,
//           as: 'employment_details',
//           include: [
//             { model: Department, as: 'department' },
//             { model: Designation, as: 'designation' },
//             { model: OfficeLocation, as: 'office_location' },
//             { model: EmployeeRole, as: 'role' },
//             {
//               model: EmployeeStatusHistory,
//               as: 'status_history',
//               separate: true,
//               order: [['change_date', 'DESC']]
//             }
//           ]
//         }
//       ]
//     });

//     if (!employee) {
//       throw new CustomError('Employee not found', 404);
//     }
//     return employee;
//   };

//   const getEmployeeByCode = async (employee_code) => {
//     const employee = await EmployeeMaster.findOne({
//       where: { employee_code },
//       include: [
//         {
//           model: EmployeeEmploymentDetails,
//           as: 'employment_details',
//           include: [
//             { model: Department, as: 'department' },
//             { model: Designation, as: 'designation' },
//             { model: OfficeLocation, as: 'office_location' },
//             { model: EmployeeRole, as: 'role' },
//             {
//               model: EmployeeStatusHistory,
//               as: 'status_history',
//               separate: true,
//               order: [['change_date', 'DESC']]
//             }
//           ]
//         }
//       ]
//     });

//     if (!employee) {
//       throw new CustomError('Employee not found with this employee code', 404);
//     }
//     return employee;
//   };

//   const getEmployeeByMobileNumber = async (employee_mobile_number) => {
//     const employee = await EmployeeMaster.findOne({
//       where: { employee_mobile_number },
//       include: [
//         {
//           model: EmployeeEmploymentDetails,
//           as: 'employment_details',
//           include: [
//             { model: Department, as: 'department' },
//             { model: Designation, as: 'designation' },
//             { model: OfficeLocation, as: 'office_location' },
//             { model: EmployeeRole, as: 'role' },
//             {
//               model: EmployeeStatusHistory,
//               as: 'status_history',
//               separate: true,
//               order: [['change_date', 'DESC']]
//             }
//           ]
//         }
//       ]
//     });

//     if (!employee) {
//       throw new CustomError('Employee not found with this mobile number', 404);
//     }
//     return employee;
//   };

//   const deactivateEmployee = async (employee_id) => {
//     const employee = await EmployeeMaster.findByPk(employee_id);
//     if (!employee) {
//       throw new CustomError('Employee not found', 404);
//     }
//     await employee.update({ is_active: false });
//     return employee;
//   };


//   /**
//    * ✨ ACTIVATE EMPLOYEE FUNCTION ✨
//    * Only activates the employee (sets is_active = true and updates status to Active)
//    * Does NOT touch probation-related fields
//    * 
//    * This function performs the following operations in a transaction:
//    * 1. Sets is_active = true in EmployeeMaster
//    * 2. Updates status from 'On_Progress' to 'Active' in EmployeeStatusHistory
//    * 
//    * @param {number} employee_id - The employee ID to activate
//    * @returns {object} Updated employee with all employment details and relationships
//    * @throws {CustomError} If employee or employment details not found
//    */
//   const activateEmployee = async (employee_id) => {
//     const transaction = await EmployeeMaster.sequelize.transaction();

//     try {
//       // 1. Find the employee
//       const employee = await EmployeeMaster.findByPk(employee_id, { transaction });
//       if (!employee) {
//         throw new CustomError('Employee not found', 404);
//       }

//       // 2. Find employment details
//       const employmentDetails = await EmployeeEmploymentDetails.findOne({
//         where: { employee_id },
//         transaction
//       });

//       if (!employmentDetails) {
//         throw new CustomError('Employment details not found for this employee', 404);
//       }

//       // 3. Check if already active
//       if (employee.is_active) {
//         throw new CustomError('Employee is already active', 400);
//       }

//       // 4. Get current date
//       const currentDate = new Date();

//       // 5. Update employee master - set active
//       await employee.update({ 
//         is_active: true 
//       }, { transaction });

//       // 6. Update status history - change from On_Progress to Active
//       const statusHistoryRecords = await EmployeeStatusHistory.findAll({
//         where: { 
//           employment_detail_id: employmentDetails.id,
//           status: 'On_Progress'
//         },
//         order: [['change_date', 'DESC']],
//         transaction
//       });

//       if (statusHistoryRecords.length > 0) {
//         // Update the most recent On_Progress record to Active
//         await statusHistoryRecords[0].update({
//           status: 'Active',
//           change_date: currentDate,
//           reason: 'Employee activated',
//           updated_by: null
//         }, { transaction });
//       } else {
//         // If no On_Progress record exists, create a new Active record
//         await EmployeeStatusHistory.create({
//           employment_detail_id: employmentDetails.id,
//           status: 'Active',
//           change_date: currentDate,
//           reason: 'Employee activated',
//           updated_by: null
//         }, { transaction });
//       }

//       // Commit transaction
//       await transaction.commit();

//       // 7. Return updated employee with all details
//       const updatedEmployee = await EmployeeMaster.findByPk(employee_id, {
//         include: [
//           {
//             model: EmployeeEmploymentDetails,
//             as: 'employment_details',
//             include: [
//               { model: Department, as: 'department' },
//               { model: Designation, as: 'designation' },
//               { model: OfficeLocation, as: 'office_location' },
//               { model: EmployeeRole, as: 'role' },
//               {
//                 model: EmployeeStatusHistory,
//                 as: 'status_history',
//                 separate: true,
//                 order: [['change_date', 'DESC']]
//               }
//             ]
//           }
//         ]
//       });

//       return updatedEmployee;

//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   };

//   /**
//    * ✨ CONFIRM PROBATION FUNCTION ✨
//    * Only confirms probation period (updates probation-related fields)
//    * Does NOT touch is_active or status history
//    * 
//    * This function performs the following operations in a transaction:
//    * 1. Sets is_probation = false
//    * 2. Sets is_confirmed_employee = true
//    * 3. Sets confirmation_date = current date
//    * 4. Sets probation_confirmation_status = 'Confirmed'
//    * 
//    * @param {number} employee_id - The employee ID to confirm probation
//    * @returns {object} Updated employee with all employment details and relationships
//    * @throws {CustomError} If employee or employment details not found
//    */
//   const confirmProbation = async (employee_id) => {
//     const transaction = await EmployeeMaster.sequelize.transaction();

//     try {
//       // 1. Find the employee
//       const employee = await EmployeeMaster.findByPk(employee_id, { transaction });
//       if (!employee) {
//         throw new CustomError('Employee not found', 404);
//       }

//       // 2. Find employment details
//       const employmentDetails = await EmployeeEmploymentDetails.findOne({
//         where: { employee_id },
//         transaction
//       });

//       if (!employmentDetails) {
//         throw new CustomError('Employment details not found for this employee', 404);
//       }

//       // 3. Check if already confirmed
//       if (!employmentDetails.is_probation) {
//         throw new CustomError('Employee is not on probation', 400);
//       }

//       if (employmentDetails.is_confirmed_employee) {
//         throw new CustomError('Employee probation is already confirmed', 400);
//       }

//       // 4. Get current date for confirmation
//       const currentDate = new Date();

//       // 5. Update employment details - ONLY probation-related fields
//       await employmentDetails.update({
//         is_probation: false,
//         is_confirmed_employee: true,
//         confirmation_date: currentDate,
//         probation_confirmation_status: 'Confirmed'
//       }, { transaction });

//       // Commit transaction
//       await transaction.commit();

//       // 6. Return updated employee with all details
//       const updatedEmployee = await EmployeeMaster.findByPk(employee_id, {
//         include: [
//           {
//             model: EmployeeEmploymentDetails,
//             as: 'employment_details',
//             include: [
//               { model: Department, as: 'department' },
//               { model: Designation, as: 'designation' },
//               { model: OfficeLocation, as: 'office_location' },
//               { model: EmployeeRole, as: 'role' },
//               {
//                 model: EmployeeStatusHistory,
//                 as: 'status_history',
//                 separate: true,
//                 order: [['change_date', 'DESC']]
//               }
//             ]
//           }
//         ]
//       });

//       return updatedEmployee;

//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   };

//   // Add these to module.exports
//   module.exports = {
//     addEmployee,
//     updateEmployee,
//     deleteEmployee,
//     getAllEmployees,
//     getEmployeeById,
//     getEmployeeByCode, 
//     getEmployeeByMobileNumber,
//     deactivateEmployee,
//     activateEmployee,      // ✅ Separated function
//     confirmProbation       // ✅ New function
//   };
 