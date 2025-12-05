const employeeManagementService = require('../services/employeeManagement.service');
const apiResponse = require('../utils/apiResponse');

const getProvisionalEmployees = async (req, res, next) => {
  try {
    const result = await employeeManagementService.getProvisionalEmployees();
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Provisional employees fetched successfully',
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

const getPermanentEmployees = async (req, res, next) => {
  try {
    const result = await employeeManagementService.getPermanentEmployees();
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Permanent employees fetched successfully',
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

const confirmEmployee = async (req, res, next) => {
  try {
    const result = await employeeManagementService.confirmEmployee(req.params.employee_id, req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee confirmed successfully',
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

const extendProbation = async (req, res, next) => {
  try {
    const result = await employeeManagementService.extendProbation(req.params.employee_id, req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee probation extended successfully',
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

const rejectEmployee = async (req, res, next) => {
  try {
    const result = await employeeManagementService.rejectEmployee(req.params.employee_id, req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee rejected successfully',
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

const getEmployeeStatistics = async (req, res, next) => {
  try {
    const result = await employeeManagementService.getEmployeeStatistics();
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee statistics fetched successfully',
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
  getProvisionalEmployees,
  getPermanentEmployees,
  confirmEmployee,
  extendProbation,
  rejectEmployee,
  getEmployeeStatistics
};