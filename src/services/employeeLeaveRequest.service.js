const EmployeeLeaveRequest = require('../models/EmployeeLeaveRequest');
const EmployeeMaster = require('../models/EmployeeMaster');
const EmployeeLeaveType = require('../models/EmployeeLeaveType');
const Admin = require('../models/Admin');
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

// Handle leave attachment upload
const handleLeaveAttachmentUpload = async (file, employee_id, leave_type) => {
  // const uploadDir = path.join(UPLOADS_ROOT, 'employee', 'leaves');
  const uploadDir = path.join(UPLOADS_ROOT, 'employee');
  console.log('Leave upload directory:', uploadDir);

  ensureDir(uploadDir);

  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedExtensions.includes(ext)) {
    throw new Error('Attachment has invalid file type. Only PDF, JPG, JPEG, PNG are allowed.');
  }

  if (file.size > maxSize) {
    throw new Error('Attachment exceeds 5MB limit.');
  }

  const randomFiveDigit = Math.floor(10000 + Math.random() * 90000);
  const sanitizedType = leave_type.replace(/[^a-zA-Z0-9]/g, '_');
  const uniqueName = `${employee_id}_leave_${sanitizedType}_${randomFiveDigit}${ext}`;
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

// Create leave request (Employee)
const createLeaveRequest = async (files, data) => {
  // Verify employee exists
  const employee = await EmployeeMaster.findByPk(data.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found. Please verify the employee ID.', 404);
  }

  // Verify leave type exists
  const leaveType = await EmployeeLeaveType.findByPk(data.leave_type_id);
  if (!leaveType) {
    throw new CustomError('Leave type not found. Please verify the leave type ID.', 404);
  }

  const leaveData = { ...data };

  // Handle file upload if provided
  if (files && files.attachment && files.attachment.length > 0) {
    try {
      const file = files.attachment[0];
      const attachmentUrl = await handleLeaveAttachmentUpload(file, data.employee_id, leaveType.leave_type_name);
      leaveData.attachment_url = attachmentUrl;
    } catch (err) {
      throw new CustomError(`Failed to upload attachment: ${err.message}`, 400);
    }
  }

  // Create the leave request
  const leaveRequest = await EmployeeLeaveRequest.create(leaveData);

  return await EmployeeLeaveRequest.findByPk(leaveRequest.leave_id, {
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: EmployeeLeaveType, as: 'leaveType', attributes: ['leave_type_id', 'leave_type_name', 'description'] }
    ]
  });
};

// Update leave request (Employee - only before approval)
const updateLeaveRequest = async (files, data) => {
  const leaveRequest = await EmployeeLeaveRequest.findByPk(data.leave_id);
  if (!leaveRequest) {
    throw new CustomError('Leave request not found. Please check the leave ID.', 404);
  }

  // Check if leave is still pending
  if (leaveRequest.status !== 'PENDING') {
    throw new CustomError('Cannot update leave request. It has already been reviewed.', 400);
  }

  const updateData = { ...data };
  let oldAttachmentUrl = null;

  // Verify leave type if being updated
  if (updateData.leave_type_id) {
    const leaveType = await EmployeeLeaveType.findByPk(updateData.leave_type_id);
    if (!leaveType) {
      throw new CustomError('Leave type not found. Please verify the leave type ID.', 404);
    }
  }

  // Handle file upload if provided
  if (files && files.attachment && files.attachment.length > 0) {
    oldAttachmentUrl = leaveRequest.attachment_url;
    try {
      const leaveType = await EmployeeLeaveType.findByPk(updateData.leave_type_id || leaveRequest.leave_type_id);
      const file = files.attachment[0];
      const attachmentUrl = await handleLeaveAttachmentUpload(file, leaveRequest.employee_id, leaveType.leave_type_name);
      updateData.attachment_url = attachmentUrl;
    } catch (err) {
      throw new CustomError(`Failed to upload attachment: ${err.message}`, 400);
    }
  }

  // Update the leave request
  await leaveRequest.update(updateData);

  // Delete old attachment if new one was uploaded
  if (oldAttachmentUrl && updateData.attachment_url && oldAttachmentUrl !== updateData.attachment_url) {
    deleteOldFile(oldAttachmentUrl);
  }

  return await EmployeeLeaveRequest.findByPk(leaveRequest.leave_id, {
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: EmployeeLeaveType, as: 'leaveType', attributes: ['leave_type_id', 'leave_type_name', 'description'] }
    ]
  });
};

// Review leave request (Admin - Approve/Reject)
const reviewLeaveRequest = async (data) => {
  const leaveRequest = await EmployeeLeaveRequest.findByPk(data.leave_id);
  if (!leaveRequest) {
    throw new CustomError('Leave request not found. Please check the leave ID.', 404);
  }

  // Check if leave is still pending
  if (leaveRequest.status !== 'PENDING') {
    throw new CustomError('Leave request has already been reviewed.', 400);
  }

  // Verify admin exists
  const admin = await Admin.findByPk(data.approved_by);
  if (!admin) {
    throw new CustomError('Admin not found. Please verify the admin ID.', 404);
  }

  // Update leave request with approval/rejection
  await leaveRequest.update({
    status: data.status,
    approved_by: data.approved_by,
    approved_at: new Date(),
    leave_approval_status: data.leave_approval_status
  });

  return await EmployeeLeaveRequest.findByPk(leaveRequest.leave_id, {
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: EmployeeLeaveType, as: 'leaveType', attributes: ['leave_type_id', 'leave_type_name', 'description'] },
      { model: Admin, as: 'approver', attributes: ['id', 'name'] }
    ]
  });
};

// Cancel leave request (Employee)
const cancelLeaveRequest = async (data) => {
  const leaveRequest = await EmployeeLeaveRequest.findByPk(data.leave_id);
  if (!leaveRequest) {
    throw new CustomError('Leave request not found. Please check the leave ID.', 404);
  }

  // Verify employee owns this leave request
  if (leaveRequest.employee_id !== data.employee_id) {
    throw new CustomError('You can only cancel your own leave requests.', 403);
  }

  // Check if leave can be cancelled (only PENDING or APPROVED can be cancelled)
  if (!['PENDING', 'APPROVED'].includes(leaveRequest.status)) {
    throw new CustomError(`Cannot cancel leave request with status: ${leaveRequest.status}`, 400);
  }

  // Update status to CANCELLED
  await leaveRequest.update({ status: 'CANCELLED' });

  return await EmployeeLeaveRequest.findByPk(leaveRequest.leave_id, {
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: EmployeeLeaveType, as: 'leaveType', attributes: ['leave_type_id', 'leave_type_name', 'description'] }
    ]
  });
};

// Delete leave request (Admin)
const deleteLeaveRequest = async (leave_id) => {
  const leaveRequest = await EmployeeLeaveRequest.findByPk(leave_id);
  if (!leaveRequest) {
    throw new CustomError('Leave request not found. It may have already been deleted.', 404);
  }

  const attachmentUrl = leaveRequest.attachment_url;

  // Delete the leave request
  const deletedCount = await EmployeeLeaveRequest.destroy({ where: { leave_id } });

  if (deletedCount === 0) {
    throw new CustomError('Failed to delete leave request.', 500);
  }

  // Delete attachment file if exists
  if (attachmentUrl) {
    deleteOldFile(attachmentUrl);
  }

  return { success: true, message: 'Leave request deleted successfully' };
};

// Get all leave requests
const getAllLeaveRequests = async () => {
  return await EmployeeLeaveRequest.findAll({
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: EmployeeLeaveType, as: 'leaveType', attributes: ['leave_type_id', 'leave_type_name', 'description'] },
      { model: Admin, as: 'approver', attributes: ['id', 'name'] }
    ],
    order: [['created_at', 'DESC']]
  });
};

// Get leave request by ID
const getLeaveRequestById = async (leave_id) => {
  const leaveRequest = await EmployeeLeaveRequest.findByPk(leave_id, {
    include: [
      { model: EmployeeMaster, as: 'employee', attributes: ['employee_id', 'first_name', 'last_name', 'employee_code'] },
      { model: EmployeeLeaveType, as: 'leaveType', attributes: ['leave_type_id', 'leave_type_name', 'description'] },
      { model: Admin, as: 'approver', attributes: ['id', 'name'] }
    ]
  });

  if (!leaveRequest) {
    throw new CustomError('Leave request not found. Please verify the leave ID.', 404);
  }

  return leaveRequest;
};

// Get leave requests by employee ID
const getLeaveRequestsByEmployeeId = async (employee_id) => {
  return await EmployeeLeaveRequest.findAll({
    where: { employee_id },
    include: [
      { model: EmployeeLeaveType, as: 'leaveType', attributes: ['leave_type_id', 'leave_type_name', 'description'] },
      { model: Admin, as: 'approver', attributes: ['id', 'name'] }
    ],
    order: [['created_at', 'DESC']]
  });
};

const createLeaveType = async (data) => {
  // const leaveType = await EmployeeLeaveType.findOne(data.leave_type_id);
  // if (leaveType) {
  //   throw new CustomError('Leave type already exists.', 400);
  // }
  return await EmployeeLeaveType.create(data);
}

const updateLeaveType = async (data) => {
  const leaveType = await EmployeeLeaveType.findByPk(data.leave_type_id);
  if (!leaveType) {
    throw new CustomError('Leave type not found. Please verify the leave type ID.', 404);
  }
  await leaveType.update(data);
  return leaveType;
}
 
// Get all leave types
const getAllLeaveTypes = async () => {
  return await EmployeeLeaveType.findAll();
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