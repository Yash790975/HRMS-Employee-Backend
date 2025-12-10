const employeeLeaveRequestService = require('../services/employeeLeaveRequest.service');
const apiResponse = require('../utils/apiResponse');

// Create leave request (Employee)
const createLeaveRequest = async (req, res, next) => {
  try {
    console.log("Create Leave Request:", req.body);
    const result = await employeeLeaveRequestService.createLeaveRequest(req.files, req.body);
    res.status(201).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 201,
      result,
      message: 'Leave request created successfully',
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

// Update leave request (Employee - before approval)
const updateLeaveRequest = async (req, res, next) => {
  try {
    console.log("Update Leave Request:", req.body);
    const result = await employeeLeaveRequestService.updateLeaveRequest(req.files, req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Leave request updated successfully',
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

// Review leave request (Admin - Approve/Reject)
const reviewLeaveRequest = async (req, res, next) => {
  try {
    console.log("Review Leave Request:", req.body);
    const result = await employeeLeaveRequestService.reviewLeaveRequest(req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: `Leave request ${req.body.status.toLowerCase()} successfully`,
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

// Cancel leave request (Employee)
const cancelLeaveRequest = async (req, res, next) => {
  try {
    console.log("Cancel Leave Request:", req.body);
    const result = await employeeLeaveRequestService.cancelLeaveRequest(req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Leave request cancelled successfully',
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

// Delete leave request (Admin)
const deleteLeaveRequest = async (req, res, next) => {
  try {
    const result = await employeeLeaveRequestService.deleteLeaveRequest(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: result.message || 'Leave request deleted successfully',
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

// Get all leave requests
const getAllLeaveRequests = async (req, res, next) => {
  try {
    const result = await employeeLeaveRequestService.getAllLeaveRequests();
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Leave requests fetched successfully',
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

// Get leave request by ID
const getLeaveRequestById = async (req, res, next) => {
  try {
    const result = await employeeLeaveRequestService.getLeaveRequestById(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Leave request fetched successfully',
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

// Get leave requests by employee ID
const getLeaveRequestsByEmployeeId = async (req, res, next) => {
  try {
    const result = await employeeLeaveRequestService.getLeaveRequestsByEmployeeId(req.params.employeeId);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee leave requests fetched successfully',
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

// Get all leave types
const getAllLeaveTypes = async (req, res, next) => {
  try {
    const result = await employeeLeaveRequestService.getAllLeaveTypes();
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Leave types fetched successfully',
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

const createLeaveType = async (req, res, next) => {
  try {
    const result = await employeeLeaveRequestService.createLeaveType(req.body);
    res.status(201).json(apiResponse({ 
      success: true,
      isException: false,
      statusCode: 201,
      result,
      message: 'Leave type created successfully',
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
}


const updateLeaveType = async (req, res, next) => {
  try {
    const result = await employeeLeaveRequestService.updateLeaveType(req.body);
    res.status(200).json(apiResponse({ 
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Leave type updated successfully',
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
  createLeaveRequest,
  updateLeaveRequest,
  reviewLeaveRequest,
  cancelLeaveRequest,
  deleteLeaveRequest,
  getAllLeaveRequests,
  getLeaveRequestById,
  getLeaveRequestsByEmployeeId,
  getAllLeaveTypes,
  createLeaveType,
  updateLeaveType
};