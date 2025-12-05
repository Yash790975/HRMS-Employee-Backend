const employeeTaskCommentService = require('../services/employeeTaskComment.service');
const apiResponse = require('../utils/apiResponse');

// Add comment to task
const addComment = async (req, res, next) => {
  try {
    console.log("Add Comment:", req.body);
    const result = await employeeTaskCommentService.addComment(req.body);
    res.status(201).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 201,
      result,
      message: 'Comment added successfully',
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

// Get all comments for a task
const getCommentsByTaskId = async (req, res, next) => {
  try {
    const result = await employeeTaskCommentService.getCommentsByTaskId(req.params.taskId);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Comments fetched successfully',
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

// Delete comment
const deleteComment = async (req, res, next) => {
  try {
    const result = await employeeTaskCommentService.deleteComment(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: result.message || 'Comment deleted successfully',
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

// Get comment by ID
const getCommentById = async (req, res, next) => {
  try {
    const result = await employeeTaskCommentService.getCommentById(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Comment fetched successfully',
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
  addComment,
  getCommentsByTaskId,
  deleteComment,
  getCommentById
};