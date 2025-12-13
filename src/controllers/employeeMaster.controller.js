const employeeMasterService = require('../services/employeeMaster.service');
const apiResponse = require('../utils/apiResponse');

const create = async (req, res, next) => {
  try {
    const { employee, employment } = req.body;
    const result = await employeeMasterService.addEmployee(employee, employment);
    return res.status(201).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 201,
      result, 
      message: 'Employee created successfully',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message || 'Internal server error',
    }));
  }
};

const update = async (req, res, next) => {
  try {
    const { employee, employment } = req.body;
    const result = await employeeMasterService.updateEmployee(employee, employment);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee updated successfully',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message || 'Internal server error', 
    }));
  }
};

const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await employeeMasterService.deleteEmployee(id);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee deleted successfully',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message || 'Internal server error',
    }));
  }
};

const getAll = async (req, res, next) => {
  try {
    const result = await employeeMasterService.getAllEmployees();
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employees fetched successfully',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message || 'Internal server error',
    }));
  }
};

const getById = async (req, res, next) => {
  try {
    const result = await employeeMasterService.getEmployeeById(req.params.id);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee fetched successfully',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message || 'Internal server error',
    }));
  }
};

const getByCode = async (req, res, next) => {
  try {
    const result = await employeeMasterService.getEmployeeByCode(req.params.code);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee fetched by code successfully',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message || 'Internal server error',
    }));
  }
};

const getByMobileNumber = async (req, res, next) => {
  try {
    const result = await employeeMasterService.getEmployeeByMobileNumber(req.params.mobileNumber);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee fetched by mobile number successfully',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message || 'Internal server error',
    }));
  }
};

const deactivate = async (req, res, next) => {
  try {
    const result = await employeeMasterService.deactivateEmployee(req.params.id);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee deactivated successfully',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message || 'Internal server error',
    }));
  }
};

/**
 * ✅ ACTIVATE EMPLOYEE CONTROLLER
 * Only sets is_active = true and updates status to Active
 * Does NOT touch probation-related fields
 */
const activate = async (req, res, next) => {
  try {
    const result = await employeeMasterService.activateEmployee(req.params.id);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee activated successfully',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message || 'Internal server error',
    }));
  }
};

/**
 * ✅ CONFIRM PROBATION CONTROLLER
 * Only updates probation-related fields
 * Does NOT touch is_active or status
 */
const confirmProbation = async (req, res, next) => {
  try {
    const result = await employeeMasterService.confirmProbation(req.params.id);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Probation confirmed successfully',
    }));
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message || 'Internal server error',
    }));
  }
};

// ADD THESE CONTROLLER FUNCTIONS TO THE EXISTING employeeMaster.controller.js

/**
 * Employee Login Controller
 */
const verifyLogin = async (req, res, next) => {
  try {
    const { personal_email, password } = req.body;
    const result = await employeeMasterService.verifyEmployeeLogin(personal_email, password);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee login successful',
    }));
  } catch (err) {
    console.error("Employee Login Error:", err);
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      result: null,
      message: err.message || 'Login failed',
    }));
  }
};

/**
 * Request OTP Controller
 */
const requestOTP = async (req, res, next) => {
  try {
    const { personal_email } = req.body;
    const message = await employeeMasterService.requestEmployeeOTP(personal_email);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      message,
    }));
  } catch (err) {
    console.error("Request OTP Error:", err);
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      message: err.message || 'Failed to request OTP',
    }));
  }
};

/**
 * Verify OTP Controller
 */
const verifyOTP = async (req, res, next) => {
  try {
    const { personal_email, otp } = req.body;
    const message = await employeeMasterService.verifyEmployeeOTP(personal_email, otp);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      message,
    }));
  } catch (err) {
    console.error("Verify OTP Error:", err);
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      message: err.message || 'Failed to verify OTP',
    }));
  }
};

/**
 * Change Password Controller
 */
const changePassword = async (req, res, next) => {
  try {
    const { personal_email, newPassword, otp } = req.body;
    const message = await employeeMasterService.changeEmployeePassword(personal_email, newPassword, otp);
    return res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      message,
    }));
  } catch (err) {
    console.error("Change Password Error:", err);
    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json(apiResponse({
      success: false,
      isException: true,
      statusCode,
      message: err.message || 'Failed to change password',
    }));
  }
};

// UPDATED MODULE.EXPORTS - Add these to existing exports
module.exports = {
  create,
  update,
  remove, 
  getAll,
  getById,
  getByCode,
  getByMobileNumber,
  deactivate,
  activate,
  confirmProbation,
  // NEW: Authentication controllers
  verifyLogin,
  requestOTP,
  verifyOTP,
  changePassword
};













































































































// const employeeMasterService = require('../services/employeeMaster.service');
// const apiResponse = require('../utils/apiResponse');

// const create = async (req, res, next) => {
//   try {
//     const { employee, employment } = req.body;
//     const result = await employeeMasterService.addEmployee(employee, employment);
//     return res.status(201).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 201,
//       result, 
//       message: 'Employee created successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     return res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message || 'Internal server error',
//     }));
//   }
// };

// const update = async (req, res, next) => {
//   try {
//     const { employee, employment } = req.body;
//     const result = await employeeMasterService.updateEmployee(employee, employment);
//     return res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employee updated successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     return res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message || 'Internal server error',
//     }));
//   }
// };

// const remove = async (req, res, next) => {
//   try {
//     const { id } = req.params;
//     const result = await employeeMasterService.deleteEmployee(id);
//     return res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employee deleted successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     return res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message || 'Internal server error',
//     }));
//   }
// };

// const getAll = async (req, res, next) => {
//   try {
//     const result = await employeeMasterService.getAllEmployees();
//     return res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employees fetched successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     return res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message || 'Internal server error',
//     }));
//   }
// };

// const getById = async (req, res, next) => {
//   try {
//     const result = await employeeMasterService.getEmployeeById(req.params.id);
//     return res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employee fetched successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     return res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message || 'Internal server error',
//     }));
//   }
// };

// const getByCode = async (req, res, next) => {
//   try {
//     const result = await employeeMasterService.getEmployeeByCode(req.params.code);
//     return res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employee fetched by code successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     return res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message || 'Internal server error',
//     }));
//   }
// };

// const getByMobileNumber = async (req, res, next) => {
//   try {
//     const result = await employeeMasterService.getEmployeeByMobileNumber(req.params.mobileNumber);
//     return res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employee fetched by mobile number successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     return res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message || 'Internal server error',
//     }));
//   }
// };

// const deactivate = async (req, res, next) => {
//   try {
//     const result = await employeeMasterService.deactivateEmployee(req.params.id);
//     return res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employee deactivated successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     return res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message || 'Internal server error',
//     }));
//   }
// };

// /**
//  * ✅ ACTIVATE EMPLOYEE CONTROLLER
//  * Only sets is_active = true and updates status to Active
//  * Does NOT touch probation-related fields
//  */
// const activate = async (req, res, next) => {
//   try {
//     const result = await employeeMasterService.activateEmployee(req.params.id);
//     return res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employee activated successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     return res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message || 'Internal server error',
//     }));
//   }
// };

// /**
//  * ✅ CONFIRM PROBATION CONTROLLER
//  * Only updates probation-related fields
//  * Does NOT touch is_active or status
//  */
// const confirmProbation = async (req, res, next) => {
//   try {
//     const result = await employeeMasterService.confirmProbation(req.params.id);
//     return res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Probation confirmed successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     return res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message || 'Internal server error',
//     }));
//   }
// };

// module.exports = {
//   create,
//   update,
//   remove,
//   getAll,
//   getById,
//   getByCode,
//   getByMobileNumber,
//   deactivate,
//   activate,
//   confirmProbation  // ✅ New controller
// };
