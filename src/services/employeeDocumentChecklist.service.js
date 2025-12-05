const EmployeeDocumentChecklist = require('../models/EmployeeDocumentChecklist');
const EmployeeMaster = require('../models/EmployeeMaster');
const CustomError = require('../exceptions/CustomError');
const { generateUniqueFileName, getDocumentUploadPath } = require('../utils/fileUpload');
const fs = require('fs'); 
const path = require('path'); 

const allowedExtensions = ['.jpg', '.jpeg', '.png', '.pdf'];  
const maxSize = 5 * 1024 * 1024; // 5MB   
  
// ✅ FIXED: Use root-level uploads folder (same as EuryFox)
const PROJECT_ROOT = process.cwd();
const UPLOADS_ROOT = path.join(PROJECT_ROOT, '..', 'uploads');  

// ✅ Ensure uploads directory exists
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true }); 
  }
};
   


// Helper: Normalize and extract URLs (string | array | json-string)
// const extractFileUrls = (value) => {
//   if (!value) return [];

//   if (Array.isArray(value)) {
//     return value.filter(v => v && v.trim() !== "");
//   }

//   // Try to parse JSON array
//   if (typeof value === "string") {
//     try {
//       const parsed = JSON.parse(value);
//       if (Array.isArray(parsed)) {
//         return parsed.filter(v => v && v.trim() !== "");
//       }
//     } catch (e) {
//       // Not JSON, treat it as single URL
//     }

//     return [value.trim()];
//   }

//   return [];
// };


const extractFileUrls = (value) => {
  if (!value) return [];

  // Case 1: Already an array
  if (Array.isArray(value)) {
    return value.filter(v => v && v.trim() !== "");
  }

  // Case 2: Try JSON.parse (stringified array or stringified string)
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      // If parsed is an array
      if (Array.isArray(parsed)) {
        return parsed.filter(v => v && v.trim() !== "");
      }

      // If parsed is a string (double-encoded string)
      if (typeof parsed === "string" && parsed.trim() !== "") {
        return [parsed.trim()];
      }

    } catch (e) {
      // Not JSON or invalid JSON: allow fallback
    }

    // Case 3: Normal single string URL
    return [value.trim()];
  }

  return [];
};



// Handle single file upload for employee documents
const handleDocumentUpload = async (file, name, employee_id, fileName) => {
  const uploadDir = path.join(UPLOADS_ROOT, 'employee');
  console.log('Upload directory path:', uploadDir);

  ensureDir(uploadDir);

  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedExtensions.includes(ext)) {
    throw new Error(`${fileName} has invalid file type`);
  }

  if (file.size > maxSize) {
    throw new Error(`${fileName} exceeds 5MB`);
  }

  const randomFiveDigit = Math.floor(10000 + Math.random() * 90000);
  const uniqueName = `${employee_id}_${name}_${fileName}_${randomFiveDigit}${ext}`;
  console.log("Unique Name : ", uniqueName);
  const filePath = path.join(uploadDir, uniqueName);
  
  try {
    fs.writeFileSync(filePath, file.buffer);
    console.log(`✅ Successfully uploaded: ${uniqueName}`);
  } catch (error) {
    console.log("❌ Upload Error : ", error);
    throw error;
  }
  
  // ✅ FIXED: Return path that matches URL structure
  return `uploads/employee/${uniqueName}`;
};

// Handle multiple file upload for employee documents
const handleMultipleDocumentUpload = async (files, name, employee_id, fileName) => {
  const uploadPromises = files.map(async (file, index) => {
    const uploadDir = path.join(UPLOADS_ROOT, 'employee');
    
    ensureDir(uploadDir);

    const ext = path.extname(file.originalname).toLowerCase();

    if (!allowedExtensions.includes(ext)) {
      throw new Error(`${fileName} file ${index + 1} has invalid file type`);
    }

    if (file.size > maxSize) {
      throw new Error(`${fileName} file ${index + 1} exceeds 5MB`);
    }

    const randomFiveDigit = Math.floor(10000 + Math.random() * 90000);
    const uniqueName = `${employee_id}_${name}_${fileName}_${index + 1}_${randomFiveDigit}${ext}`;
    console.log("Unique Name : ", uniqueName);
    const filePath = path.join(uploadDir, uniqueName);
    
    try {
      fs.writeFileSync(filePath, file.buffer);
      console.log(`✅ Successfully uploaded: ${uniqueName}`);
      // ✅ FIXED: Return path that matches URL structure
      return `uploads/employee/${uniqueName}`;
    } catch (error) {
      console.log("❌ Upload Error : ", error);
      throw error;
    }
  });

  return await Promise.all(uploadPromises);
};

// Helper function to delete old file(s)
// const deleteOldFile = (oldUrl) => {
//   if (!oldUrl) return;
  
//   try {
//     // Handle both string and array URLs
//     const urlsToDelete = Array.isArray(oldUrl) ? oldUrl : [oldUrl];
    
//     urlsToDelete.forEach(url => {
//       if (url) {
//         // ✅ FIXED: Extract relative path correctly
//         const relativePath = url.replace(/^uploads[\\/]/, '');
//         const oldFilePath = path.join(UPLOADS_ROOT, relativePath);
        
//         if (fs.existsSync(oldFilePath)) {
//           fs.unlinkSync(oldFilePath);
//           console.log(`🗑️ Deleted old file: ${oldFilePath}`);
//         }
//       }
//     });
//   } catch (error) {
//     console.error(`❌ Error deleting old file: ${error.message}`);
//   }
// };

// ✅ FIXED deleteOldFile function
const deleteOldFile = (oldUrl) => {
  if (!oldUrl) {
    console.log('⚠️ No URL provided for deletion');
    return;
  }
  
  try {
    // Handle both string and array URLs
    const urlsToDelete = Array.isArray(oldUrl) ? oldUrl : [oldUrl];
    
    urlsToDelete.forEach(url => {
      if (url && url.trim() !== '') {
        console.log(`\n🔍 Processing URL: ${url}`);
        
        // Construct the file path
        let filePath;
        if (url.startsWith('uploads/')) {
          filePath = path.join(UPLOADS_ROOT, url.replace('uploads/', ''));
        } else if (url.startsWith('uploads\\')) {
          filePath = path.join(UPLOADS_ROOT, url.replace('uploads\\', ''));
        } else {
          filePath = path.join(UPLOADS_ROOT, url);
        }
        
        console.log(`📂 Full path: ${filePath}`);
        
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log(`✅ Successfully deleted: ${path.basename(filePath)}`);
        } else {
          console.log(`⚠️ File not found: ${path.basename(filePath)}`);
        }
      }
    });
  } catch (error) {
    console.error(`❌ Error deleting file: ${error.message}`);
  }
};

class DocumentData {
  constructor(employee_id) {
    this.employee_id = employee_id;

    this.resume_url = null;
    this.signed_offer_letter_url = null;
    this.cheque_for_trainee_url = null;
    this.medical_certificate_for_trainee_url = null;
    this.pan_card_url = null;
    this.aadhaar_card_url = null;
    this.passport_url = null;
    this.tenth_marks_card_url = null;
    this.twelfth_marks_card_url = null;
    this.passport_size_photo_url = null;
    
    this.degree_marks_card_certificate_url = null;
    this.master_marks_card_certificate_url = null;
    this.current_local_address_proof_url = null;
    this.permanent_address_proof_url = null;
    this.experience_letter_url = null;
    this.relieving_letter_url = null;
    this.last_3months_payslip_url = null;
  }

  setDocumentUrl(field, url) {
    const key = `${field}_url`;
    if (Object.hasOwnProperty.call(this, key)) {
      this[key] = url;
      console.log(`✅ Set ${key} = ${JSON.stringify(url)}`);
    } else {
      console.warn(`⚠️ Invalid document field: ${field}, expected key: ${key}`);
      console.log('Available keys:', Object.keys(this));
    }
  }

  toJSON() {
    return { ...this };
  }
}

// Add new document checklist   
const addDocumentChecklist = async (files, data) => { 
  // Check if employee exists
  console.log(data);
  const employee = await EmployeeMaster.findByPk(data.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found. Please verify the employee ID and try again.', 404);
  }

  const employeeName = `${employee.first_name}${employee.last_name}`;
  const employeeId = employee.employee_id;
  const documentData = new DocumentData(employee.employee_id);

  console.log('📎 Files received:', Object.keys(files || {}));

  // Process each file field if files are provided
  if (files && Object.keys(files).length > 0) {
    for (const fieldName in files) {
      const fileArray = files[fieldName];
      if (fileArray && fileArray.length > 0) {
        
        try {
          // Handle multiple files for last_3months_payslip
          if (fieldName === 'last_3months_payslip' && fileArray.length > 1) {
            const results = await handleMultipleDocumentUpload(fileArray, employeeName, employeeId, fieldName);
            console.log(`📎 ${fieldName} multiple files uploaded:`, results);
            documentData.setDocumentUrl(fieldName, results);
          } else {
            // Handle single file for all other fields
            const file = fileArray[0];
            const result = await handleDocumentUpload(file, employeeName, employeeId, fieldName);
            console.log(`📎 ${fieldName} uploaded:`, result);
            documentData.setDocumentUrl(fieldName, result);
          }
        } catch (err) {
          console.error(`❌ Failed to upload ${fieldName}:`, err.message);
          throw new CustomError(`Failed to upload ${fieldName}: ${err.message}`, 400);
        }
      }
    }
  }

  const finalData = documentData.toJSON();
  console.log("📝 FinalData : ", finalData); 

  // Check if employee already has document checklist
  const existingChecklist = await EmployeeDocumentChecklist.findOne({
    where: { employee_id: data.employee_id }
  });
  if (existingChecklist) {
    throw new CustomError('Document checklist already exists for this employee. Please use update instead.', 400);
  }

  return await EmployeeDocumentChecklist.create(finalData);
};



// Update document checklist
const updateDocumentChecklist = async (files, data) => {
  const checklist = await EmployeeDocumentChecklist.findByPk(data.checklist_id);
  if (!checklist) {
    throw new CustomError('Document checklist not found. Please check the checklist ID and try again.', 404);
  }

  // Get employee details for file naming
  const employee = await EmployeeMaster.findByPk(checklist.employee_id);
  if (!employee) {
    throw new CustomError('Employee not found for this checklist.', 404);
  }

  const employeeName = `${employee.first_name}${employee.last_name}`;
  const employeeId = employee.employee_id;
  
  // Store old URLs for deletion
  const oldUrls = {};
  
  // Prepare update data with existing values
  const updateData = { ...data };

  console.log('📎 Files received for update:', Object.keys(files || {}));

  // Process file uploads if any
  if (files && Object.keys(files).length > 0) {
    for (const fieldName in files) {
      const fileArray = files[fieldName];
      if (fileArray && fileArray.length > 0) {
        const fieldKey = `${fieldName}_url`;
        
        // Store old URL for deletion
        oldUrls[fieldKey] = checklist[fieldKey];
        
        try {
          // Handle multiple files for last_3months_payslip
          if (fieldName === 'last_3months_payslip' && fileArray.length > 1) {
            const results = await handleMultipleDocumentUpload(fileArray, employeeName, employeeId, fieldName);
            console.log(`📎 ${fieldName} multiple files uploaded for update:`, results);
            updateData[fieldKey] = results;
          } else {
            // Handle single file for all other fields
            const file = fileArray[0];
            const result = await handleDocumentUpload(file, employeeName, employeeId, fieldName);
            console.log(`📎 ${fieldName} uploaded for update:`, result);
            updateData[fieldKey] = result;
          }
        } catch (err) {
          console.error(`❌ Failed to upload ${fieldName}:`, err.message);
          throw new CustomError(`Failed to upload ${fieldName}: ${err.message}`, 400);
        }
      }
    }
  }

  console.log('📝 Update data:', updateData);

  // Update the database with new data
  await checklist.update(updateData);
  
  // Delete old files after successful database update
  for (const fieldKey in oldUrls) {
    if (oldUrls[fieldKey] && updateData[fieldKey] && oldUrls[fieldKey] !== updateData[fieldKey]) {
      deleteOldFile(oldUrls[fieldKey]);
    }
  }

  // Return the updated checklist
  return await EmployeeDocumentChecklist.findByPk(data.checklist_id);
};

// Delete document checklist
// const deleteDocumentChecklist = async (checklist_id) => {
//   // First get the checklist to access file URLs
//   const checklist = await EmployeeDocumentChecklist.findByPk(checklist_id);
//   if (!checklist) {
//     throw new CustomError('Document checklist not found. It may have already been deleted.', 404);
//   }

//   // Get all file URLs from the checklist
//   const fileFields = [
//     'resume_url', 'passport_size_photo_url', 'pan_card_url', 'aadhaar_card_url',
//     'passport_url', 'tenth_marks_card_url', 'twelfth_marks_card_url',
//     'degree_marks_card_certificate_url', 'master_marks_card_certificate_url',
//     'current_local_address_proof_url', 'permanent_address_proof_url',
//     'experience_letter_url', 'relieving_letter_url', 'last_3months_payslip_url',
//     'signed_offer_letter_url', 'cheque_for_trainee_url', 'medical_certificate_for_trainee_url'
//   ];

//   // Delete the database record
//   const deletedCount = await EmployeeDocumentChecklist.destroy({
//     where: { checklist_id }
//   });

//   if (deletedCount === 0) {
//     throw new CustomError('Document checklist not found. It may have already been deleted.', 404);
//   }

//   // Delete associated files after successful database deletion
//   fileFields.forEach(field => {
//     if (checklist[field]) {
//       deleteOldFile(checklist[field]);
//     }
//   });
// };


// ✅ COMPLETE deleteDocumentChecklist function
const deleteDocumentChecklist = async (checklist_id) => {
  console.log(`\n${'='.repeat(70)}`);
  console.log(`🗑️  DELETING DOCUMENT CHECKLIST`);
  console.log(`${'='.repeat(70)}`);
  console.log(`Checklist ID: ${checklist_id}`);
  console.log(`Time: ${new Date().toLocaleString()}`);
  console.log(`${'='.repeat(70)}\n`);
  
  // Step 1: Get the checklist from database
  const checklist = await EmployeeDocumentChecklist.findByPk(checklist_id);
  if (!checklist) {
    throw new CustomError('Document checklist not found. It may have already been deleted.', 404);
  }

  console.log('📋 Checklist Found:');
  console.log(`   ID: ${checklist.checklist_id}`);
  console.log(`   Employee ID: ${checklist.employee_id}\n`);

  // Step 2: Get all file field names
  const fileFields = [
    'resume_url',
    'signed_offer_letter_url',
    'cheque_for_trainee_url',
    'medical_certificate_for_trainee_url',
    'pan_card_url',
    'aadhaar_card_url',
    'passport_url',
    'tenth_marks_card_url',
    'twelfth_marks_card_url',
    'passport_size_photo_url',
    'degree_marks_card_certificate_url',
    'master_marks_card_certificate_url',
    'current_local_address_proof_url',
    'permanent_address_proof_url',
    'experience_letter_url',
    'relieving_letter_url',
    'last_3months_payslip_url'
  ];

  // Step 3: Collect all file URLs
  const filesToDelete = [];
  console.log('📎 Files to Delete:\n');
  
  fileFields.forEach(field => {
    const fileUrl = checklist[field];
    if (fileUrl) {
      if (Array.isArray(fileUrl)) {
        // Handle array of URLs (like payslips)
        filesToDelete.push(...fileUrl);
        console.log(`   ${field}: ${fileUrl.length} files`);
        fileUrl.forEach((url, idx) => {
          console.log(`      [${idx + 1}] ${url}`);
        });
      } else {
        // Handle single URL
        filesToDelete.push(fileUrl);
        console.log(`   ${field}: ${fileUrl}`);
      }
    }
  });

  console.log(`\n📊 Total Files: ${filesToDelete.length}\n`);

  // Step 4: Delete from database FIRST
  console.log('💾 Deleting from database...');
  const deletedCount = await EmployeeDocumentChecklist.destroy({
    where: { checklist_id }
  });

  if (deletedCount === 0) {
    throw new CustomError('Failed to delete checklist from database.', 500);
  }

  console.log('✅ Database record deleted\n');

  // Step 5: Delete files from disk
  console.log(`${'='.repeat(70)}`);
  console.log('🗑️  DELETING FILES FROM DISK');
  console.log(`${'='.repeat(70)}\n`);
  
  let successCount = 0;
  let failCount = 0;

  filesToDelete.forEach((fileUrl, index) => {
    console.log(`[${index + 1}/${filesToDelete.length}] ${fileUrl}`);
    
    try {
      if (fileUrl && fileUrl.trim() !== '') {
        // Construct file path
        let filePath;
        if (fileUrl.startsWith('uploads/')) {
          filePath = path.join(UPLOADS_ROOT, fileUrl.replace('uploads/', ''));
        } else if (fileUrl.startsWith('uploads\\')) {
          filePath = path.join(UPLOADS_ROOT, fileUrl.replace('uploads\\', ''));
        } else {
          filePath = path.join(UPLOADS_ROOT, fileUrl);
        }
        
        console.log(`   Path: ${filePath}`);
        
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log(`   ✅ Deleted\n`);
          successCount++;
        } else {
          console.log(`   ⚠️  Not found\n`);
          failCount++;
        }
      }
    } catch (error) {
      console.error(`   ❌ Error: ${error.message}\n`);
      failCount++;
    }
  });

  // Step 6: Show summary
  console.log(`${'='.repeat(70)}`);
  console.log('📊 DELETION SUMMARY');
  console.log(`${'='.repeat(70)}`);
  console.log(`✅ Files Deleted: ${successCount}`);
  console.log(`⚠️  Files Not Found: ${failCount}`);
  console.log(`📁 Total Processed: ${filesToDelete.length}`);
  console.log(`⏰ Completed at: ${new Date().toLocaleString()}`);
  console.log(`${'='.repeat(70)}\n`);

  return {
    success: true,
    message: 'Document checklist and associated files deleted successfully',
    filesDeleted: successCount,
    filesFailed: failCount,
    totalFiles: filesToDelete.length
  };
};


/**
 * Delete document checklist by employee ID (for cascade delete when employee is deleted)
 * This function deletes both the database record AND the physical files
 */
// const deleteDocumentChecklistByEmployeeId = async (employee_id) => {
//   console.log(`\n🔍 Looking for document checklist for employee_id: ${employee_id}`);
  
//   // First get the checklist to access file URLs
//   const checklist = await EmployeeDocumentChecklist.findOne({
//     where: { employee_id }
//   });
  
//   if (!checklist) {
//     console.log(`ℹ️ No document checklist found for employee_id: ${employee_id}`);
//     return { deleted: false, message: 'No checklist found' };
//   }

//   console.log(`📋 Found checklist ID: ${checklist.checklist_id}`);

//   // Get all file URLs from the checklist
//   const fileFields = [
//     'resume_url',
//     'signed_offer_letter_url',
//     'cheque_for_trainee_url',
//     'medical_certificate_for_trainee_url',
//     'pan_card_url',
//     'aadhaar_card_url',
//     'passport_url',
//     'tenth_marks_card_url',
//     'twelfth_marks_card_url',
//     'passport_size_photo_url',
//     'degree_marks_card_certificate_url',
//     'master_marks_card_certificate_url',
//     'current_local_address_proof_url',
//     'permanent_address_proof_url',
//     'experience_letter_url',
//     'relieving_letter_url',
//     'last_3months_payslip_url'
//   ];

//   // Collect all file URLs to delete
//   const filesToDelete = [];
//   fileFields.forEach(field => {
//     const fileUrl = checklist[field];
//     if (fileUrl) {
//       if (Array.isArray(fileUrl)) {
//         filesToDelete.push(...fileUrl);
//       } else {
//         filesToDelete.push(fileUrl);
//       }
//     }
//   });

//   console.log(`📎 Found ${filesToDelete.length} files to delete`);

//   // Delete the database record
//   const deletedCount = await EmployeeDocumentChecklist.destroy({
//     where: { employee_id }
//   });

//   if (deletedCount > 0) {
//     console.log(`✅ Database record deleted for employee_id: ${employee_id}`);
    
//     // Delete associated files after successful database deletion
//     let successCount = 0;
//     let failCount = 0;

//     filesToDelete.forEach((fileUrl) => {
//       try {
//         if (fileUrl && fileUrl.trim() !== '') {
//           // Construct file path
//           let filePath;
//           if (fileUrl.startsWith('uploads/')) {
//             filePath = path.join(UPLOADS_ROOT, fileUrl.replace('uploads/', ''));
//           } else if (fileUrl.startsWith('uploads\\')) {
//             filePath = path.join(UPLOADS_ROOT, fileUrl.replace('uploads\\', ''));
//           } else {
//             filePath = path.join(UPLOADS_ROOT, fileUrl);
//           }
          
//           if (fs.existsSync(filePath)) {
//             fs.unlinkSync(filePath);
//             console.log(`   ✅ Deleted: ${path.basename(filePath)}`);
//             successCount++;
//           } else {
//             console.log(`   ⚠️ Not found: ${path.basename(filePath)}`);
//             failCount++;
//           }
//         }
//       } catch (error) {
//         console.error(`   ❌ Error deleting file: ${error.message}`);
//         failCount++;
//       }
//     });

//     console.log(`\n📊 Files deleted: ${successCount}, Failed: ${failCount}`);
    
//     return { 
//       deleted: true, 
//       message: `Checklist and ${successCount} files deleted successfully`,
//       filesDeleted: successCount,
//       filesFailed: failCount
//     };
//   }

//   return { deleted: false, message: 'Failed to delete checklist' };
// };

// Get all document checklists


// const deleteDocumentChecklistByEmployeeId = async (employee_id) => {
//   console.log(`\n🔍 Checking document checklist for employee_id: ${employee_id}`);

//   // Fetch checklist
//   const checklist = await EmployeeDocumentChecklist.findOne({
//     where: { employee_id }
//   });

//   if (!checklist) {
//     console.log(`ℹ️ No document checklist found.`);
//     return { deleted: false, message: "No checklist found" };
//   }

//   console.log(`📋 Checklist found (ID: ${checklist.checklist_id})`);

//   const fileFields = [
//     'resume_url',
//     'signed_offer_letter_url',
//     'cheque_for_trainee_url',
//     'medical_certificate_for_trainee_url',
//     'pan_card_url',
//     'aadhaar_card_url',
//     'passport_url',
//     'tenth_marks_card_url',
//     'twelfth_marks_card_url',
//     'passport_size_photo_url',
//     'degree_marks_card_certificate_url',
//     'master_marks_card_certificate_url',
//     'current_local_address_proof_url',
//     'permanent_address_proof_url',
//     'experience_letter_url',
//     'relieving_letter_url',
//     'last_3months_payslip_url'
//   ];

//   // Extract all URLs from all fields
//   let filesToDelete = [];

//   fileFields.forEach(field => {
//     const urls = extractFileUrls(checklist[field]);
//     filesToDelete.push(...urls);
//   });

//   console.log(`📎 Total files to delete: ${filesToDelete.length}`);

//   // Delete DB record
//   const deletedCount = await EmployeeDocumentChecklist.destroy({
//     where: { employee_id }
//   });

//   if (deletedCount === 0) {
//     return { deleted: false, message: "Failed to delete checklist" };
//   }

//   console.log(`✅ Checklist row deleted successfully`);

//   // Delete files
//   let success = 0;
//   let failed = 0;

//   for (const url of filesToDelete) {
//     try {
//       let cleanUrl = url.replace(/^uploads[\\/]/, ""); // remove leading uploads/
//       const filePath = path.join(UPLOADS_ROOT, cleanUrl);

//       if (fs.existsSync(filePath)) {
//         fs.unlinkSync(filePath);
//         console.log(`   ✅ Deleted file: ${path.basename(filePath)}`);
//         success++;
//       } else {
//         console.log(`   ⚠️ Not found: ${path.basename(filePath)}`);
//         failed++;
//       }
//     } catch (err) {
//       console.error(`   ❌ Error deleting file: ${err.message}`);
//       failed++;
//     }
//   }

//   console.log(`\n📊 Deleted: ${success}, Failed: ${failed}`);

//   return {
//     deleted: true,
//     message: `Checklist and ${success} files deleted successfully`,
//     filesDeleted: success,
//     filesFailed: failed
//   };
// };


const deleteDocumentChecklistByEmployeeId = async (employee_id) => {
  console.log(`\n🔍 Checking document checklist for employee_id: ${employee_id}`);

  const checklist = await EmployeeDocumentChecklist.findOne({
    where: { employee_id }
  });

  if (!checklist) {
    console.log(`ℹ️ No document checklist found.`);
    return { deleted: false, message: "No checklist found" };
  }

  console.log(`📋 Checklist found (ID: ${checklist.checklist_id})`);

  const fileFields = [
    'resume_url',
    'signed_offer_letter_url',
    'cheque_for_trainee_url',
    'medical_certificate_for_trainee_url',
    'pan_card_url',
    'aadhaar_card_url',
    'passport_url',
    'tenth_marks_card_url',
    'twelfth_marks_card_url',
    'passport_size_photo_url',
    'degree_marks_card_certificate_url',
    'master_marks_card_certificate_url',
    'current_local_address_proof_url',
    'permanent_address_proof_url',
    'experience_letter_url',
    'relieving_letter_url',
    'last_3months_payslip_url'
  ];

  let filesToDelete = [];

  fileFields.forEach(field => {
    const urls = extractFileUrls(checklist[field]);
    filesToDelete.push(...urls);
  });

  console.log(`📎 Total files to delete: ${filesToDelete.length}`);

  const deletedCount = await EmployeeDocumentChecklist.destroy({
    where: { employee_id }
  });

  if (deletedCount === 0) {
    return { deleted: false, message: "Failed to delete checklist" };
  }

  console.log(`✅ Checklist row deleted successfully`);

  let success = 0;
  let failed = 0;

  for (const url of filesToDelete) {
    try {
      let clean = url.replace(/^uploads[\\/]/, "");
      const filePath = path.join(UPLOADS_ROOT, clean);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`   ✅ Deleted: ${path.basename(filePath)}`);
        success++;
      } else {
        console.log(`   ⚠️ Not found: ${path.basename(filePath)}`);
        failed++;
      }
    } catch (err) {
      console.error(`   ❌ Error deleting file: ${err.message}`);
      failed++;
    }
  }

  console.log(`\n📊 Deleted: ${success}, Failed: ${failed}`);

  return {
    deleted: true,
    message: `Checklist and ${success} files deleted successfully`,
    filesDeleted: success,
    filesFailed: failed
  };
};


const getAllDocumentChecklists = async () => {
  return await EmployeeDocumentChecklist.findAll({
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
};

// Get document checklist by ID
const getDocumentChecklistById = async (checklist_id) => {
  const documentChecklist = await EmployeeDocumentChecklist.findByPk(checklist_id, {
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!documentChecklist) {
    throw new CustomError('Document checklist not found. Please verify the checklist ID.', 404);
  }
  return documentChecklist;
};

// Get document checklist by employee ID
const getDocumentChecklistByEmployeeId = async (employee_id) => {
  const documentChecklist = await EmployeeDocumentChecklist.findOne({
    where: { employee_id },
    include: [
      {
        model: EmployeeMaster,
        attributes: ['employee_id', 'first_name', 'last_name', 'employee_code']
      }
    ]
  });
  if (!documentChecklist) {
    throw new CustomError('Document checklist not found for this employee. Please create one first.', 404);
  }
  return documentChecklist;
};

// Generate unique document URL
const generateDocumentUrl = (employeeId, documentType, originalFileName) => {
  const uniqueFileName = generateUniqueFileName(employeeId, documentType, originalFileName);
  const uploadPath = getDocumentUploadPath(employeeId);
  return `${uploadPath}/${uniqueFileName}`;
};

module.exports = {
  addDocumentChecklist,
  updateDocumentChecklist,
  deleteDocumentChecklist,
  deleteDocumentChecklistByEmployeeId,
  getAllDocumentChecklists,
  getDocumentChecklistById,
  getDocumentChecklistByEmployeeId,
  generateDocumentUrl
};