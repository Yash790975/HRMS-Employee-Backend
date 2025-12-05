



const employeeDocumentChecklistService = require('../services/employeeDocumentChecklist.service');
const apiResponse = require('../utils/apiResponse');
const path = require('path'); 
const fs = require('fs');

const create = async (req, res, next) => {
  try {
    console.log("Create for Employee Document Checklist:", req.body);
    const result = await employeeDocumentChecklistService.addDocumentChecklist(req.files, req.body);
    res.status(201).json(apiResponse({
      success: true, 
      isException: false,
      statusCode: 201,      
      result,
      message: 'Employee document checklist created successfully',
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
    console.log("Update for Employee Document Checklist:", req.body);
    const result = await employeeDocumentChecklistService.updateDocumentChecklist(req.files, req.body);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee document checklist updated successfully',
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
    const result = await employeeDocumentChecklistService.deleteDocumentChecklist(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result: {
        filesDeleted: result.filesDeleted || 0,
        filesFailed: result.filesFailed || 0
      },
      message: result.message || 'Employee document checklist deleted successfully',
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
    const result = await employeeDocumentChecklistService.getAllDocumentChecklists();
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee document checklists fetched successfully',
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
    const result = await employeeDocumentChecklistService.getDocumentChecklistById(req.params.id);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee document checklist fetched successfully',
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
    const result = await employeeDocumentChecklistService.getDocumentChecklistByEmployeeId(req.params.employeeId);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result,
      message: 'Employee document checklist fetched by employee ID successfully',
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

const generateDocumentUrl = async (req, res, next) => {
  try {
    const { employeeId, documentType, originalFileName } = req.body;
    const result = employeeDocumentChecklistService.generateDocumentUrl(employeeId, documentType, originalFileName);
    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result: { documentUrl: result },
      message: 'Employee document URL generated successfully',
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

// ✅ NEW: Debug endpoint to check file paths and existence
const debugFilePaths = async (req, res, next) => {
  try {
    const checklist_id = req.params.id;
    const EmployeeDocumentChecklist = require('../models/EmployeeDocumentChecklist');
    
    const checklist = await EmployeeDocumentChecklist.findByPk(checklist_id);
    if (!checklist) {
      return res.status(404).json(apiResponse({
        success: false,
        isException: false,
        statusCode: 404,
        result: null,
        message: 'Checklist not found'
      }));
    }

    const PROJECT_ROOT = process.cwd();
    const UPLOADS_ROOT = path.join(PROJECT_ROOT, '..', 'uploads');
    
    const fileFields = [
      'resume_url', 'signed_offer_letter_url', 'cheque_for_trainee_url',
      'medical_certificate_for_trainee_url', 'pan_card_url', 'aadhaar_card_url',
      'passport_url', 'tenth_marks_card_url', 'twelfth_marks_card_url',
      'passport_size_photo_url', 'degree_marks_card_certificate_url',
      'master_marks_card_certificate_url', 'current_local_address_proof_url',
      'permanent_address_proof_url', 'experience_letter_url', 'relieving_letter_url',
      'last_3months_payslip_url'
    ];

    const fileStatus = [];

    fileFields.forEach(field => {
      const fileUrl = checklist[field];
      if (fileUrl) {
        const urls = Array.isArray(fileUrl) ? fileUrl : [fileUrl];
        
        urls.forEach(url => {
          let filePath;
          if (url.startsWith('uploads/')) {
            filePath = path.join(UPLOADS_ROOT, url.replace('uploads/', ''));
          } else if (url.startsWith('uploads\\')) {
            filePath = path.join(UPLOADS_ROOT, url.replace('uploads\\', ''));
          } else {
            filePath = path.join(UPLOADS_ROOT, url);
          }
          
          fileStatus.push({
            field: field,
            storedUrl: url,
            constructedPath: filePath,
            fileExists: fs.existsSync(filePath),
            directoryExists: fs.existsSync(path.dirname(filePath)),
            directoryPath: path.dirname(filePath)
          });
        });
      }
    });

    // List actual files in the employee directory
    const employeeDir = path.join(UPLOADS_ROOT, 'employee');
    let actualFiles = [];
    if (fs.existsSync(employeeDir)) {
      actualFiles = fs.readdirSync(employeeDir);
    }

    res.status(200).json(apiResponse({
      success: true,
      isException: false,
      statusCode: 200,
      result: {
        checklist_id: checklist_id,
        employee_id: checklist.employee_id,
        systemInfo: {
          projectRoot: PROJECT_ROOT,
          uploadsRoot: UPLOADS_ROOT,
          uploadsRootExists: fs.existsSync(UPLOADS_ROOT),
          employeeFolder: employeeDir,
          employeeFolderExists: fs.existsSync(employeeDir)
        },
        filesInDatabase: fileStatus,
        actualFilesInFolder: actualFiles,
        totalFilesInDb: fileStatus.length,
        totalFilesInFolder: actualFiles.length
      },
      message: 'Debug information retrieved successfully'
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
  getByEmployeeId,
  generateDocumentUrl,
  debugFilePaths  // ✅ Export the new debug function
};

































































// const employeeDocumentChecklistService = require('../services/employeeDocumentChecklist.service');
// const apiResponse = require('../utils/apiResponse');

// const create = async (req, res, next) => {
//   try {
//     console.log("Create for Employee Document Checklist:", req.body);
//     const result = await employeeDocumentChecklistService.addDocumentChecklist(req.files, req.body);
//     res.status(201).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 201,      
//       result,
//       message: 'Employee document checklist created successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message,
//     }));
//   }
// };

// const update = async (req, res, next) => {
//   try {
//     console.log("Update for Employee Document Checklist:", req.body);
//     const result = await employeeDocumentChecklistService.updateDocumentChecklist(req.files, req.body);
//     res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employee document checklist updated successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message,
//     }));
//   }
// };




// const remove = async (req, res, next) => {
//   try {
//     await employeeDocumentChecklistService.deleteDocumentChecklist(req.params.id);
//     res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result: null,
//       message: 'Employee document checklist deleted successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message,
//     }));
//   }
// };






// const getAll = async (req, res, next) => {
//   try {
//     const result = await employeeDocumentChecklistService.getAllDocumentChecklists();
//     res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employee document checklists fetched successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message,
//     }));
//   }
// };

// const getById = async (req, res, next) => {
//   try {
//     const result = await employeeDocumentChecklistService.getDocumentChecklistById(req.params.id);
//     res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employee document checklist fetched successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message,
//     }));
//   }
// };

// const getByEmployeeId = async (req, res, next) => {
//   try {
//     const result = await employeeDocumentChecklistService.getDocumentChecklistByEmployeeId(req.params.employeeId);
//     res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result,
//       message: 'Employee document checklist fetched by employee ID successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message,
//     }));
//   }
// };

// const generateDocumentUrl = async (req, res, next) => {
//   try {
//     const { employeeId, documentType, originalFileName } = req.body;
//     const result = employeeDocumentChecklistService.generateDocumentUrl(employeeId, documentType, originalFileName);
//     res.status(200).json(apiResponse({
//       success: true,
//       isException: false,
//       statusCode: 200,
//       result: { documentUrl: result },
//       message: 'Employee document URL generated successfully',
//     }));
//   } catch (err) {
//     const statusCode = err.statusCode || 500;
//     res.status(statusCode).json(apiResponse({
//       success: false,
//       isException: true,
//       statusCode,
//       result: null,
//       message: err.message,
//     }));
//   }
// };

// module.exports = {
//   create,
//   update,
//   remove,
//   getAll,
//   getById,
//   getByEmployeeId,
//   generateDocumentUrl
// };
     