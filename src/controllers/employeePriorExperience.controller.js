const employeePriorExperienceService = require('../services/employeePriorExperience.service');
const apiResponse = require('../utils/apiResponse'); 

const create = async (req, res, next) => {
  try {
    const result = await employeePriorExperienceService.addPriorExperience(req.body);
    res.status(201).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 201, 
      result,
      message: 'Employee prior experience created successfully',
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
    const result = await employeePriorExperienceService.updatePriorExperience(req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee prior experience updated successfully',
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
    await employeePriorExperienceService.deletePriorExperience(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result: null,
      message: 'Employee prior experience deleted successfully',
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
    const result = await employeePriorExperienceService.getAllPriorExperience();
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee prior experience records fetched successfully',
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
    const result = await employeePriorExperienceService.getPriorExperienceById(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee prior experience fetched successfully',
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

const getByEmployeeId = async (req, res, next) => {
  try {
    const result = await employeePriorExperienceService.getPriorExperienceByEmployeeId(req.params.employeeId);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee prior experience fetched by employee ID successfully',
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
  getById,
  getByEmployeeId
};