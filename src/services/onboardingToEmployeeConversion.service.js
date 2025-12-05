const EmployeeMaster = require('./employeeMaster.service');
// const EmployeeEmploymentDetails = require('../models/EmployeeEmploymentDetails');
// const EmployeeEmploymentDetails = require('../models/EmployeeEmploymentDetails')
// const EmployeePassportDetails = require('../../models/employees/EmployeePassportDetails');
// const EmployeePriorExperience = require('../../models/employees/EmployeePriorExperience');
// const EmployeeSkills = require('../../models/employees/EmployeeSkills');
// const EmployeeFamilyDetails = require('../../models/employees/EmployeeFamilyDetails');
// const EmployeeInsuranceDetails = require('../../models/employees/EmployeeInsuranceDetails');
// const EmployeeChildrenDetails = require('../../models/employees/EmployeeChildrenDetails');
// const EmployeeBankAccountDetails = require('../../models/employees/EmployeeBankAccountDetails');
// const EmployeeReferences = require('../../models/employees/EmployeeReferences');
// const EmployeeDocumentChecklist = require('../../models/employees/EmployeeDocumentChecklist');

// Onboarding models 
// const HROnboardingEmployee = require('../../models/onboarding/HROnboardingEmployees');
// const PassportDetails = require('../../models/onboarding/PassportDetails');
// const PriorExperience = require('../../models/onboarding/PriorExperience');
// const EmployeeSkillsOnboarding = require('../../models/onboarding/EmployeeSkills');
// const FamilyDetails = require('../../models/onboarding/FamilyDetails');
// const InsuranceDetails = require('../../models/onboarding/InsuranceDetails');
// const ChildrenDetails = require('../../models/onboarding/ChildrenDetails');
// const BankAccountDetails = require('../../models/onboarding/BankAccountDetails');
// const References = require('../../models/onboarding/References');
// const DocumentChecklist = require('../../models/onboarding/DocumentChecklist');
// const OnboardingStatus = require('../../models/onboarding/OnboardingStatus');

const CustomError = require('../exceptions/CustomError');
const fs = require('fs');
const path = require('path');

// Generate employee code based on role and employee ID
const generateEmployeeCode = (role, employeeId) => {
  const paddedId = employeeId.toString().padStart(4, '0');
  const rolePrefixes = {
    'EMPLOYEE': 'EMP',
    'MANAGER': 'MAN',
    'HR': 'HR',
    'FINANCE': 'FIN',
    'IT': 'IT',
    'ADMIN': 'ADM'
  };
  return `${rolePrefixes[role] || 'EMP'}${paddedId}`;
};

// Copy files from onboarding to employee directory
const copyDocumentFiles = async (onboardingDocuments, employeeId) => {
  const onboardingDir = path.join(__dirname, '..', '..', 'uploads', 'onboarding');
  const employeeDir = path.join(__dirname, '..', '..', 'uploads', 'employee');

  // Ensure employee directory exists
  if (!fs.existsSync(employeeDir)) {
    fs.mkdirSync(employeeDir, { recursive: true });
  }

  const copiedUrls = {};
  const documentFields = [
    'passport_size_photo_url', 'resume_url', 'signed_offer_letter_url', 
    'cheque_for_trainee_url', 'medical_certificate_for_trainee_url', 
    'pan_card_url', 'aadhaar_card_url', 'passport_url', 
    'tenth_marks_card_url', 'twelfth_marks_card_url', 
    'degree_marks_card_certificate_url', 'master_marks_card_certificate_url', 
    'current_local_address_proof_url', 'permanent_address_proof_url', 
    'experience_letter_url', 'relieving_letter_url', 'last_3months_payslip_url' 
  ]; 

  for (const field of documentFields) { 
    const url = onboardingDocuments[field]; 
    if (url) { 
      try { 
        if (Array.isArray(url)) {
          // Handle multiple files (like payslips)
          const copiedArray = [];
          for (const singleUrl of url) {
            const fileName = singleUrl.split('/').pop();
            const sourcePath = path.join(onboardingDir, fileName);
            const newFileName = fileName.replace(/^\d+_/, `${employeeId}_`);
            const destPath = path.join(employeeDir, newFileName);
            
            if (fs.existsSync(sourcePath)) {
              fs.copyFileSync(sourcePath, destPath);
              copiedArray.push(`/uploads/employee/${newFileName}`);
            }
          }
          copiedUrls[field] = copiedArray;
        } else {
          // Handle single file
          const fileName = url.split('/').pop();
          const sourcePath = path.join(onboardingDir, fileName);
          const newFileName = fileName.replace(/^\d+_/, `${employeeId}_`);
          const destPath = path.join(employeeDir, newFileName);
          
          if (fs.existsSync(sourcePath)) {
            fs.copyFileSync(sourcePath, destPath);
            copiedUrls[field] = `/uploads/employee/${newFileName}`;
          }
        }
      } catch (error) {
        console.error(`Error copying file for ${field}:`, error);
        // Continue with other files even if one fails
      }
    }
  }

  return copiedUrls;
};

// Convert onboarding employee to permanent employee
const convertOnboardingToEmployee = async (onboardingEmployeeId, employmentDetails) => {
  const transaction = await EmployeeMaster.sequelize.transaction();
  let createdRecords = {
    employee: null,
    employment: null,
    passport: null,
    experience: [],
    skills: [],
    family: null,
    insurance: null,
    children: [],
    bank: null,
    references: [],
    documents: null
  };

  try {
    // 1. Get onboarding employee data
    const onboardingEmployee = await HROnboardingEmployee.findByPk(onboardingEmployeeId);
    if (!onboardingEmployee) {
      throw new CustomError('Onboarding employee not found', 404);
    }

    // 2. Create Employee Master record
    const employeeData = {
      employee_code: 'TEMP', // Will be updated after getting ID
      employee_mobile_number: onboardingEmployee.employee_mobile_number,
      alternate_mobile_number: onboardingEmployee.alternate_mobile_number,
      first_name: onboardingEmployee.first_name,
      middle_name: onboardingEmployee.middle_name,
      last_name: onboardingEmployee.last_name,
      gender: onboardingEmployee.gender,          
      birth_place: onboardingEmployee.birth_place,
      date_of_birth: onboardingEmployee.date_of_birth,
      age: onboardingEmployee.age,
      blood_group: onboardingEmployee.blood_group,
      marital_status: onboardingEmployee.marital_status,
      spouse_name: onboardingEmployee.spouse_name,
      aadhaar_number: onboardingEmployee.aadhaar_number,
      pan_number: onboardingEmployee.pan_number,
      personal_email: onboardingEmployee.personal_email,
      alternative_email: onboardingEmployee.alternative_email,
      nationality: onboardingEmployee.nationality,
      religion: onboardingEmployee.religion,
      hobbies: onboardingEmployee.hobbies,
      current_full_address: onboardingEmployee.current_full_address,
      current_city: onboardingEmployee.current_city,
      current_district: onboardingEmployee.current_district,
      current_state: onboardingEmployee.current_state,
      current_country: onboardingEmployee.current_country,
      current_pin_code: onboardingEmployee.current_pin_code,
      permanent_full_address: onboardingEmployee.permanent_full_address,
      permanent_city: onboardingEmployee.permanent_city,
      permanent_district: onboardingEmployee.permanent_district,
      permanent_state: onboardingEmployee.permanent_state,
      permanent_country: onboardingEmployee.permanent_country,
      permanent_pin_code: onboardingEmployee.permanent_pin_code,
      emergency_contact_name1: onboardingEmployee.emergency_contact_name1,
      emergency_contact_relationship1: onboardingEmployee.emergency_contact_relationship1,
      emergency_contact_number1: onboardingEmployee.emergency_contact_number1,
      emergency_contact_name2: onboardingEmployee.emergency_contact_name2,
      emergency_contact_relationship2: onboardingEmployee.emergency_contact_relationship2,
      emergency_contact_number2: onboardingEmployee.emergency_contact_number2,
      is_active: true
    };

    const employee = await EmployeeMaster.create(employeeData, { transaction });
    createdRecords.employee = employee;

    // Generate and update employee code
    const employeeCode = generateEmployeeCode(employmentDetails.employee_role, employee.employee_id);
    await employee.update({ employee_code: employeeCode }, { transaction });

    // 3. Create Employment Details
    const employmentData = {
      ...employmentDetails,
      employee_id: employee.employee_id
    };

    const employment = await EmployeeEmploymentDetails.create(employmentData, { transaction });
    createdRecords.employment = employment;

    // 4. Copy Passport Details
    const onboardingPassport = await PassportDetails.findOne({
      where: { onboarding_employee_id: onboardingEmployeeId }
    });
    if (onboardingPassport) {
      const passportData = {
        employee_id: employee.employee_id,
        passport_number: onboardingPassport.passport_number,
        place_of_issue: onboardingPassport.place_of_issue,
        date_of_issue: onboardingPassport.date_of_issue,
        date_of_expiry: onboardingPassport.date_of_expiry
      };
      const passport = await EmployeePassportDetails.create(passportData, { transaction });
      createdRecords.passport = passport;
    }

    // 5. Copy Prior Experience
    const onboardingExperiences = await PriorExperience.findAll({
      where: { onboarding_employee_id: onboardingEmployeeId }
    });
    for (const exp of onboardingExperiences) {
      const experienceData = {
        employee_id: employee.employee_id,
        post_held: exp.post_held,
        department_function: exp.department_function,
        company_name_size: exp.company_name_size,
        city: exp.city,
        tenure_years_months: exp.tenure_years_months
      };
      const experience = await EmployeePriorExperience.create(experienceData, { transaction });
      createdRecords.experience.push(experience);
    }

    // 6. Copy Skills
    const onboardingSkills = await EmployeeSkillsOnboarding.findAll({
      where: { onboarding_employee_id: onboardingEmployeeId }
    });
    for (const skill of onboardingSkills) {
      const skillData = {
        employee_id: employee.employee_id,
        skill_area: skill.skill_area,
        skills_acquired: skill.skills_acquired,
        certification_grade: skill.certification_grade,
        project_summary: skill.project_summary
      };
      const employeeSkill = await EmployeeSkills.create(skillData, { transaction });
      createdRecords.skills.push(employeeSkill);
    }

    // 7. Copy Family Details
    const onboardingFamily = await FamilyDetails.findOne({
      where: { onboarding_employee_id: onboardingEmployeeId }
    });
    if (onboardingFamily) {
      const familyData = {
        employee_id: employee.employee_id,
        fathers_full_name: onboardingFamily.fathers_full_name,
        fathers_dob: onboardingFamily.fathers_dob,
        fathers_occupation: onboardingFamily.fathers_occupation,
        mothers_full_name: onboardingFamily.mothers_full_name,
        mothers_dob: onboardingFamily.mothers_dob,
        mothers_occupation: onboardingFamily.mothers_occupation,
        spouse_full_name: onboardingFamily.spouse_full_name,
        spouse_dob: onboardingFamily.spouse_dob,
        spouse_occupation: onboardingFamily.spouse_occupation
      };
      const family = await EmployeeFamilyDetails.create(familyData, { transaction });
      createdRecords.family = family;
    }

    // 8. Copy Insurance Details
    const onboardingInsurance = await InsuranceDetails.findOne({
      where: { onboarding_employee_id: onboardingEmployeeId }
    });
    if (onboardingInsurance) {
      const insuranceData = {
        employee_id: employee.employee_id,
        self_name: onboardingInsurance.self_name,
        self_dob: onboardingInsurance.self_dob,
        self_age: onboardingInsurance.self_age,
        self_gender: onboardingInsurance.self_gender,
        marital_status: onboardingInsurance.marital_status
      };
      const insurance = await EmployeeInsuranceDetails.create(insuranceData, { transaction });
      createdRecords.insurance = insurance;
    }

    // 9. Copy Children Details
    const onboardingChildren = await ChildrenDetails.findAll({
      where: { onboarding_employee_id: onboardingEmployeeId }
    });
    for (const child of onboardingChildren) {
      const childData = {
        employee_id: employee.employee_id,
        child_number: child.child_number,
        child_name: child.child_name,
        child_dob: child.child_dob,
        child_age: child.child_age,
        child_gender: child.child_gender
      };
      const employeeChild = await EmployeeChildrenDetails.create(childData, { transaction });
      createdRecords.children.push(employeeChild);
    }

    // 10. Copy Bank Account Details
    const onboardingBank = await BankAccountDetails.findOne({
      where: { onboarding_employee_id: onboardingEmployeeId }
    });
    if (onboardingBank) {
      const bankData = {
        employee_id: employee.employee_id,
        account_holder_name: onboardingBank.account_holder_name,
        registered_mobile_number: onboardingBank.registered_mobile_number,
        account_number: onboardingBank.account_number,
        ifsc_code: onboardingBank.ifsc_code,
        bank_name: onboardingBank.bank_name,
        branch_name: onboardingBank.branch_name,
        account_type: onboardingBank.account_type
      };
      const bank = await EmployeeBankAccountDetails.create(bankData, { transaction });
      createdRecords.bank = bank;
    }

    // 11. Copy References
    const onboardingReferences = await References.findAll({
      where: { onboarding_employee_id: onboardingEmployeeId }
    });
    for (const ref of onboardingReferences) {
      const referenceData = {
        employee_id: employee.employee_id,
        reference_name: ref.reference_name,
        reference_mobile_number: ref.reference_mobile_number,
        area: ref.area,
        organization: ref.organization,
        relationship_with_reference: ref.relationship_with_reference
      };
      const reference = await EmployeeReferences.create(referenceData, { transaction });
      createdRecords.references.push(reference);
    }

    // 12. Copy Document Checklist
    const onboardingDocuments = await DocumentChecklist.findOne({
      where: { onboarding_employee_id: onboardingEmployeeId }
    });
    if (onboardingDocuments) {
      // Copy files from onboarding to employee directory
      const copiedUrls = await copyDocumentFiles(onboardingDocuments, employee.employee_id);
      
      const documentData = {
        employee_id: employee.employee_id,
        ...copiedUrls
      };
      const documents = await EmployeeDocumentChecklist.create(documentData, { transaction });
      createdRecords.documents = documents;
    }

    await transaction.commit();

    return {
      success: true,
      employee,
      employment,
      message: 'Employee successfully converted from onboarding to permanent employee'
    };

  } catch (error) {
    await transaction.rollback();
    
    // Rollback: Delete any created records and files
    await rollbackCreatedRecords(createdRecords);
    
    throw new CustomError(`Failed to convert onboarding employee: ${error.message}`, 500);
  }
};

// Rollback function to clean up created records
const rollbackCreatedRecords = async (createdRecords) => {
  try {
    // Delete in reverse order to handle foreign key constraints
    if (createdRecords.documents) {
      await EmployeeDocumentChecklist.destroy({
        where: { checklist_id: createdRecords.documents.checklist_id }
      });
    }

    for (const reference of createdRecords.references) {
      await EmployeeReferences.destroy({
        where: { reference_id: reference.reference_id }
      });
    }

    if (createdRecords.bank) {
      await EmployeeBankAccountDetails.destroy({
        where: { bank_id: createdRecords.bank.bank_id }
      });
    }

    for (const child of createdRecords.children) {
      await EmployeeChildrenDetails.destroy({
        where: { child_id: child.child_id }
      });
    }

    if (createdRecords.insurance) {
      await EmployeeInsuranceDetails.destroy({
        where: { insurance_id: createdRecords.insurance.insurance_id }
      });
    }

    if (createdRecords.family) {
      await EmployeeFamilyDetails.destroy({
        where: { family_id: createdRecords.family.family_id }
      });
    }

    for (const skill of createdRecords.skills) {
      await EmployeeSkills.destroy({
        where: { skill_id: skill.skill_id }
      });
    }

    for (const experience of createdRecords.experience) {
      await EmployeePriorExperience.destroy({
        where: { experience_id: experience.experience_id }
      });
    }

    if (createdRecords.passport) {
      await EmployeePassportDetails.destroy({
        where: { passport_id: createdRecords.passport.passport_id }
      });
    }

    if (createdRecords.employment) {
      await EmployeeEmploymentDetails.destroy({
        where: { id: createdRecords.employment.id }
      });
    }

    if (createdRecords.employee) {
      await EmployeeMaster.destroy({
        where: { employee_id: createdRecords.employee.employee_id }
      });
    }

    console.log('Rollback completed successfully');
  } catch (rollbackError) {
    console.error('Error during rollback:', rollbackError);
  }
};

// Delete onboarding records after successful conversion
const deleteOnboardingRecords = async (onboardingEmployeeId) => {
  const transaction = await EmployeeMaster.sequelize.transaction();

  try {
    // Delete in reverse order (from child to parent)
    await OnboardingStatus.destroy({
      where: { onboarding_employee_id: onboardingEmployeeId }
    }, { transaction });

    await DocumentChecklist.destroy({
      where: { onboarding_employee_id: onboardingEmployeeId }
    }, { transaction });

    await References.destroy({
      where: { onboarding_employee_id: onboardingEmployeeId }
    }, { transaction });

    await BankAccountDetails.destroy({
      where: { onboarding_employee_id: onboardingEmployeeId }
    }, { transaction });

    await ChildrenDetails.destroy({
      where: { onboarding_employee_id: onboardingEmployeeId }
    }, { transaction });

    await InsuranceDetails.destroy({
      where: { onboarding_employee_id: onboardingEmployeeId }
    }, { transaction });

    await FamilyDetails.destroy({
      where: { onboarding_employee_id: onboardingEmployeeId }
    }, { transaction });

    await EmployeeSkillsOnboarding.destroy({
      where: { onboarding_employee_id: onboardingEmployeeId }
    }, { transaction });

    await PriorExperience.destroy({
      where: { onboarding_employee_id: onboardingEmployeeId }
    }, { transaction });

    await PassportDetails.destroy({
      where: { onboarding_employee_id: onboardingEmployeeId }
    }, { transaction });

    await HROnboardingEmployee.destroy({
      where: { onboarding_employee_id: onboardingEmployeeId }
    }, { transaction });

    await transaction.commit();
    console.log('Onboarding records deleted successfully');
  } catch (error) {
    await transaction.rollback();
    throw new CustomError(`Failed to delete onboarding records: ${error.message}`, 500);
  }
};

// Get all onboarding employees ready for conversion
const getOnboardingEmployeesForConversion = async () => {
  return await HROnboardingEmployee.findAll({
    include: [
      {
        model: require('../../models/onboarding/EmployeeInvitation'),
        attributes: ['invitation_id', 'employee_email', 'invited_by_hr_id']
      }
    ],
    order: [['onboarding_employee_id', 'ASC']]
  });
};

module.exports = {
  convertOnboardingToEmployee,
  deleteOnboardingRecords,
  getOnboardingEmployeesForConversion,
  rollbackCreatedRecords
};