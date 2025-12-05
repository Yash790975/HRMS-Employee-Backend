const path = require('path');
const fs = require('fs');

// Create unique filename for document uploads
const generateUniqueFileName = (employeeId, documentType, originalFileName) => {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 8);
    const fileExtension = path.extname(originalFileName);
    
    return `${employeeId}_${documentType}_${timestamp}_${randomString}${fileExtension}`;
};
 
// Ensure upload directory exists
const ensureUploadDirectory = (uploadPath) => {
    if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
    }
};    

// Get upload path for documents
const getDocumentUploadPath = (employeeId) => {
    return path.join('uploads', 'documents', employeeId.toString());
};

// Validate file type
const validateFileType = (fileName, allowedTypes = ['.jpg', '.jpeg', '.png', '.pdf', '.doc', '.docx']) => {
    const fileExtension = path.extname(fileName).toLowerCase();
    return allowedTypes.includes(fileExtension);
};

// Validate file size (in bytes)
const validateFileSize = (fileSize, maxSize = 5 * 1024 * 1024) => { // 5MB default
    return fileSize <= maxSize;
};

module.exports = {
    generateUniqueFileName,
    ensureUploadDirectory,
    getDocumentUploadPath,
    validateFileType,
    validateFileSize
};