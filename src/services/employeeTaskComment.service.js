const EmployeeTaskComment = require('../models/EmployeeTaskComment');
const EmployeeTask = require('../models/EmployeeTasks');
const EmployeeMaster = require('../models/EmployeeMaster');
const Admin = require('../models/Admin');
const CustomError = require('../exceptions/CustomError');

// Add comment to task
const addComment = async (data) => {
  // Verify task exists
  const task = await EmployeeTask.findByPk(data.task_id);
  if (!task) {
    throw new CustomError('Task not found. Please verify the task ID.', 404);
  }

  // Verify the commenter exists (either employee or admin)
  if (data.commented_by_employee_id) {
    const employee = await EmployeeMaster.findByPk(data.commented_by_employee_id);
    if (!employee) {
      throw new CustomError('Employee not found. Please verify the employee ID.', 404);
    }
  }

  if (data.commented_by_admin_id) {
    const admin = await Admin.findByPk(data.commented_by_admin_id);
    if (!admin) {
      throw new CustomError('Admin not found. Please verify the admin ID.', 404);
    }
  }

  // Create the comment
  const comment = await EmployeeTaskComment.create(data);

  return await EmployeeTaskComment.findByPk(comment.comment_id, {
    include: [
      { model: EmployeeTask, as: 'task', attributes: ['task_id', 'title'] },
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name'] },
      { model: Admin, as: 'admin', attributes: ['id', 'name'] }
    ]
  });
};

// Get all comments for a task
const getCommentsByTaskId = async (task_id) => {
  // Verify task exists
  const task = await EmployeeTask.findByPk(task_id);
  if (!task) {
    throw new CustomError('Task not found. Please verify the task ID.', 404);
  }

  return await EmployeeTaskComment.findAll({
    where: { task_id },
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name'] },
      { model: Admin, as: 'admin', attributes: ['id', 'name'] }
    ],
    order: [['created_at', 'ASC']]
  });
};

// Delete comment
const deleteComment = async (comment_id) => {
  const comment = await EmployeeTaskComment.findByPk(comment_id);
  if (!comment) {
    throw new CustomError('Comment not found. It may have already been deleted.', 404);
  }

  const deletedCount = await EmployeeTaskComment.destroy({ where: { comment_id } });

  if (deletedCount === 0) {
    throw new CustomError('Failed to delete comment.', 500);
  }

  return { success: true, message: 'Comment deleted successfully' };
};

// Get comment by ID
const getCommentById = async (comment_id) => {
  const comment = await EmployeeTaskComment.findByPk(comment_id, {
    include: [
      { model: EmployeeTask, as: 'task', attributes: ['task_id', 'title'] },
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name'] },
      { model: Admin, as: 'admin', attributes: ['id', 'name'] }
    ]
  });

  if (!comment) {
    throw new CustomError('Comment not found. Please verify the comment ID.', 404);
  }

  return comment;
};

module.exports = {
  addComment,
  getCommentsByTaskId,
  deleteComment,
  getCommentById
};