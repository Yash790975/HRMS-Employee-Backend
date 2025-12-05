const employeePassportDetailsService = require('../services//employeePassportDetails.service');
const apiResponse = require('../utils/apiResponse');

const create = async (req, res, next) => {
  try {
    const result = await employeePassportDetailsService.addPassportDetails(req.body);
    res.status(201).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 201, 
      result,
      message: 'Employee passport details created successfully',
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
    const result = await employeePassportDetailsService.updatePassportDetails(req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee passport details updated successfully',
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
    await employeePassportDetailsService.deletePassportDetails(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result: null,
      message: 'Employee passport details deleted successfully',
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
    console.log('📋 Controller: getAll method started');
    console.log('📋 Request URL:', req.originalUrl);
    console.log('📋 Request method:', req.method);


    const result = await employeePassportDetailsService.getAllPassportDetails();

    console.log('📋 Service result:', result ? `Found ${result.length} records` : 'No result');

    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200, 
      result,
      message: 'Employee passport details fetched successfully',
    })); 
  } catch (err) {
    console.error('getAll error:', err); // Add this line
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

    console.log('🔍 Controller: getById method started');
    console.log('🔍 Request URL:', req.originalUrl);
    console.log('🔍 Requested ID:', req.params.id);

    const result = await employeePassportDetailsService.getPassportDetailsById(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee passport details fetched successfully',
    }));
  } catch (err) {

        console.error('🔍 getById error:', err);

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
    const result = await employeePassportDetailsService.getPassportDetailsByEmployeeId(req.params.employeeId);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee passport details fetched by employee ID successfully',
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