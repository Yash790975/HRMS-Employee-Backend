const employeeRoleService = require('../services/employeeRole.service');
const apiResponse = require('../utils/apiResponse');

const create = async (req, res, next) => {
  try {
    const result = await employeeRoleService.addEmployeeRole(req.body);
    res.status(201).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 201,
      result,
      message: 'Employee role created successfully',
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

const update = async (req, res, next) => {
  try {
    const result = await employeeRoleService.updateEmployeeRole(req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee role updated successfully',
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

const remove = async (req, res, next) => {
  try {
    await employeeRoleService.deleteEmployeeRole(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result: null,
      message: 'Employee role deleted successfully',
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

const getAll = async (req, res, next) => {
  try {
    const result = await employeeRoleService.getAllEmployeeRoles();
    console.log(result)
    res.status(200).json(apiResponse({
      success: true, 
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee roles fetched successfully',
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

const getById = async (req, res, next) => {
  try {
    const result = await employeeRoleService.getEmployeeRoleById(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee role fetched successfully',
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
  create,
  update,
  remove,
  getAll,
  getById
};