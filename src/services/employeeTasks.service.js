const EmployeeTask = require('../models/EmployeeTasks');
const EmployeeMaster = require('../models/EmployeeMaster');
const Admin = require('../models/Admin');
const EmployeeTaskHistory = require('../models/EmployeeTaskHistory');
const CustomError = require('../exceptions/CustomError');
const fs = require('fs');
const path = require('path');

const allowedExtensions = ['.jpg', '.jpeg', '.png', '.pdf'];
const maxSize = 5 * 1024 * 1024; // 5MB

const PROJECT_ROOT = process.cwd();
const UPLOADS_ROOT = path.join(PROJECT_ROOT, '..', 'uploads');

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Handle task attachment upload
const handleTaskAttachmentUpload = async (file, employee_id, task_title) => {
  // const uploadDir = path.join(UPLOADS_ROOT, 'employee', 'tasks');
  const uploadDir = path.join(UPLOADS_ROOT, 'employee');
  console.log('Task upload directory:', uploadDir);

  ensureDir(uploadDir);

  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedExtensions.includes(ext)) {
    throw new Error('Attachment has invalid file type. Only PDF, JPG, JPEG, PNG are allowed.');
  }

  if (file.size > maxSize) {
    throw new Error('Attachment exceeds 5MB limit.');
  }

  const randomFiveDigit = Math.floor(10000 + Math.random() * 90000);
  const sanitizedTitle = task_title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
  const uniqueName = `${employee_id}_task_${sanitizedTitle}_${randomFiveDigit}${ext}`;
  console.log("Unique Name:", uniqueName);
  const filePath = path.join(uploadDir, uniqueName);

  try {
    fs.writeFileSync(filePath, file.buffer);
    console.log(`✅ Successfully uploaded: ${uniqueName}`);
  } catch (error) {
    console.log("❌ Upload Error:", error);
    throw error;
  }

  return `uploads/employee/${uniqueName}`;
};

// Delete old attachment file
const deleteOldFile = (oldUrl) => {
  if (!oldUrl || oldUrl.trim() === '') return;

  try {
    console.log(`\n🔍 Processing URL for deletion: ${oldUrl}`);
    
    let filePath;
    if (oldUrl.startsWith('uploads/')) {
      filePath = path.join(UPLOADS_ROOT, oldUrl.replace('uploads/', ''));
    } else if (oldUrl.startsWith('uploads\\')) {
      filePath = path.join(UPLOADS_ROOT, oldUrl.replace('uploads\\', ''));
    } else {
      filePath = path.join(UPLOADS_ROOT, oldUrl);
    }

    console.log(`📂 Full path: ${filePath}`);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`✅ Successfully deleted: ${path.basename(filePath)}`);
    } else {
      console.log(`⚠️ File not found: ${path.basename(filePath)}`);
    }
  } catch (error) {
    console.error(`❌ Error deleting file: ${error.message}`);
  }
};

// Create task history entry
const createTaskHistory = async (task_id, old_status, new_status, changed_by_employee_id, changed_by_admin_id) => {
  try {
    await EmployeeTaskHistory.create({
      task_id,
      old_status,
      new_status,
      changed_by_employee_id,
      changed_by_admin_id
    });
    console.log(`✅ Task history created: ${old_status} -> ${new_status}`);
  } catch (error) {
    console.error(`❌ Failed to create task history: ${error.message}`);
  }
};

// Create new task (Admin only)
const createTask = async (files, data) => {
  // Verify employee exists
  const employee = await EmployeeMaster.findByPk(data.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found. Please verify the employee ID.', 404);
  }

  // Verify admin exists
  const admin = await Admin.findByPk(data.assigned_by);
  if (!admin) {
    throw new CustomError('Admin not found. Please verify the admin ID.', 404);
  }

  const taskData = { ...data };

  // Handle file upload if provided
  if (files && files.attachment && files.attachment.length > 0) {
    try {
      const file = files.attachment[0];
      const attachmentUrl = await handleTaskAttachmentUpload(file, data.employee_id, data.title);
      taskData.attachment_url = attachmentUrl;
    } catch (err) {
      throw new CustomError(`Failed to upload attachment: ${err.message}`, 400);
    }
  }

  // Create the task
  console.log("Incoming taskData:", taskData);

  const task = await EmployeeTask.create(taskData);

  // Create history entry for task creation
  await createTaskHistory(task.task_id, null, task.status, null, data.assigned_by);

  return await EmployeeTask.findByPk(task.task_id, {
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: Admin, as: 'assigner', attributes: ['id', 'name'] }
    ]
  });
};

// Update task by Admin (can update all fields)
const updateTaskByAdmin = async (files, data) => {
  const task = await EmployeeTask.findByPk(data.task_id);
  if (!task) {
    throw new CustomError('Task not found. Please check the task ID.', 404);
  }

  // Verify admin exists
  const admin = await Admin.findByPk(data.changed_by_admin_id);
  if (!admin) {
    throw new CustomError('Admin not found. Please verify the admin ID.', 404);
  }

  const oldStatus = task.status;
  const updateData = { ...data };
  delete updateData.changed_by_admin_id; // Remove helper field

  let oldAttachmentUrl = null;

  // Handle file upload if provided
  if (files && files.attachment && files.attachment.length > 0) {
    oldAttachmentUrl = task.attachment_url;
    try {
      const file = files.attachment[0];
      const attachmentUrl = await handleTaskAttachmentUpload(file, task.employee_id, task.title);
      updateData.attachment_url = attachmentUrl;
    } catch (err) {
      throw new CustomError(`Failed to upload attachment: ${err.message}`, 400);
    }
  }

  // Update the task
  await task.update(updateData);

  // Create history entry if status changed
  if (updateData.status && updateData.status !== oldStatus) {
    await createTaskHistory(task.task_id, oldStatus, updateData.status, null, data.changed_by_admin_id);
  }

  // Delete old attachment if new one was uploaded
  if (oldAttachmentUrl && updateData.attachment_url && oldAttachmentUrl !== updateData.attachment_url) {
    deleteOldFile(oldAttachmentUrl);
  }

  return await EmployeeTask.findByPk(task.task_id, {
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: Admin, as: 'assigner', attributes: ['id', 'name'] }
    ]
  });
};

// Update task status by Employee (can only update status)
const updateTaskStatusByEmployee = async (data) => {
  const task = await EmployeeTask.findByPk(data.task_id);
  if (!task) {
    throw new CustomError('Task not found. Please check the task ID.', 404);
  }

  // Verify employee exists and owns this task
  const employee = await EmployeeMaster.findByPk(data.changed_by_employee_id);
  if (!employee) {
    throw new CustomError('Employee not found. Please verify the employee ID.', 404);
  }

  if (task.employee_id !== data.changed_by_employee_id) {
    throw new CustomError('You can only update your own tasks.', 403);
  }

  const oldStatus = task.status;

  // Update only the status
  await task.update({ status: data.status });

  // Create history entry
  await createTaskHistory(task.task_id, oldStatus, data.status, data.changed_by_employee_id, null);

  return await EmployeeTask.findByPk(task.task_id, {
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: Admin, as: 'assigner', attributes: ['id', 'name'] }
    ]
  });
};

// Delete task
const deleteTask = async (task_id) => {
  const task = await EmployeeTask.findByPk(task_id);
  if (!task) {
    throw new CustomError('Task not found. It may have already been deleted.', 404);
  }

  const attachmentUrl = task.attachment_url;

  // Delete the task (history entries will be cascade deleted if FK is set)
  const deletedCount = await EmployeeTask.destroy({ where: { task_id } });

  if (deletedCount === 0) {
    throw new CustomError('Failed to delete task.', 500);
  }

  // Delete attachment file if exists
  if (attachmentUrl) {
    deleteOldFile(attachmentUrl);
  }

  return { success: true, message: 'Task deleted successfully' };
};

// Get all tasks
const getAllTasks = async () => {
  return await EmployeeTask.findAll({
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: Admin, as: 'assigner', attributes: ['id', 'name'] }
    ],
    order: [['created_at', 'DESC']]
  });
};

// Get task by ID
const getTaskById = async (task_id) => {
  const task = await EmployeeTask.findByPk(task_id, {
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: Admin, as: 'assigner', attributes: ['id', 'name'] }
    ]
  });

  if (!task) {
    throw new CustomError('Task not found. Please verify the task ID.', 404);
  }

  return task;
};

// Get tasks by employee ID
const getTasksByEmployeeId = async (employee_id) => {
  return await EmployeeTask.findAll({
    where: { employee_id },
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: Admin, as: 'assigner', attributes: ['id', 'name'] }
    ],
    order: [['created_at', 'DESC']]
  });
};

// Get task history
const getTaskHistory = async (task_id) => {
  const task = await EmployeeTask.findByPk(task_id);
  if (!task) {
    throw new CustomError('Task not found. Please verify the task ID.', 404);
  }

  return await EmployeeTaskHistory.findAll({
    where: { task_id },
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name'] },
      { model: Admin, as: 'admin', attributes: ['id', 'name'] }
    ],
    order: [['change_time', 'ASC']]
  });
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