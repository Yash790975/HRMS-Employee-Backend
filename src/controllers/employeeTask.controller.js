const employeeTaskService = require('../services/employeeTasks.service');
const apiResponse = require('../utils/apiResponse');

// Create task (Admin only)
const createTask = async (req, res, next) => {
  try {
    console.log("Create Task:", req.body);
    const result = await employeeTaskService.createTask(req.files, req.body);
    res.status(201).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 201,
      result,
      message: 'Task created successfully',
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

// Update task by Admin (can update all fields)
const updateTaskByAdmin = async (req, res, next) => {
  try {
    console.log("Update Task (Admin):", req.body);
    const result = await employeeTaskService.updateTaskByAdmin(req.files, req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Task updated successfully',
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

// Update task status by Employee (can only update status)
const updateTaskStatusByEmployee = async (req, res, next) => {
  try {
    console.log("Update Task Status (Employee):", req.body);
    const result = await employeeTaskService.updateTaskStatusByEmployee(req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Task status updated successfully',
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

// Delete task
const deleteTask = async (req, res, next) => {
  try {
    const result = await employeeTaskService.deleteTask(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: result.message || 'Task deleted successfully',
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

// Get all tasks
const getAllTasks = async (req, res, next) => {
  try {
    const result = await employeeTaskService.getAllTasks();
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Tasks fetched successfully',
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

// Get task by ID
const getTaskById = async (req, res, next) => {
  try {
    const result = await employeeTaskService.getTaskById(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Task fetched successfully',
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

// Get tasks by employee ID
const getTasksByEmployeeId = async (req, res, next) => {
  try {
    const result = await employeeTaskService.getTasksByEmployeeId(req.params.employeeId);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee tasks fetched successfully',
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

// Get task history
const getTaskHistory = async (req, res, next) => {
  try {
    const result = await employeeTaskService.getTaskHistory(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Task history fetched successfully',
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
  createTask,
  updateTaskByAdmin,
  updateTaskStatusByEmployee,
  deleteTask,
  getAllTasks,
  getTaskById,
  getTasksByEmployeeId,
  getTaskHistory
};