const onboardingToEmployeeConversionService = require('../services/onboardingToEmployeeConversion.service');
const apiResponse = require('../utils/apiResponse');

const convertToEmployee = async (req, res, next) => {
  try {
    const { onboarding_employee_id, employment_details } = req.body;
    
    console.log('Converting onboarding employee to permanent employee:', {
      onboarding_employee_id,
      employment_details
    });

    const result = await onboardingToEmployeeConversionService.convertOnboardingToEmployee(
      onboarding_employee_id,
      employment_details
    );

    // After successful conversion, delete onboarding records
    if (result.success) {
      try {
        await onboardingToEmployeeConversionService.deleteOnboardingRecords(onboarding_employee_id);
        console.log('Onboarding records cleaned up successfully');
      } catch (cleanupError) {
        console.error('Warning: Failed to cleanup onboarding records:', cleanupError.message);
        // Don't fail the main operation if cleanup fails
      }
    }

    res.status(201).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 201,
      result: {
        employee: result.employee,
        employment: result.employment,
        employee_code: result.employee.employee_code
      },
      message: 'Onboarding employee successfully converted to permanent employee',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message,
    }));
  }
};

const getOnboardingEmployeesForConversion = async (req, res, next) => {
  try {
    const result = await onboardingToEmployeeConversionService.getOnboardingEmployeesForConversion();
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Onboarding employees ready for conversion fetched successfully',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message,
    }));
  }
};

const rollbackEmployee = async (req, res, next) => {
  try {
    const { employee_id } = req.params;
    
    // This would be implemented if you need manual rollback functionality
    // For now, rollback happens automatically during conversion failures
    
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result: null,
      message: 'Rollback functionality is handled automatically during conversion failures',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message,
    }));
  }
};

module.exports = {
  convertToEmployee,
  getOnboardingEmployeesForConversion,
  rollbackEmployee
};