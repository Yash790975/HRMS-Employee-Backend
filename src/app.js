const express = require('express');
const path = require('path');
const app = express();
const cors = require('cors');
const morgan = require('morgan');


// Employee routes
const departmentRoutes = require('./routes/department.routes');
const designationRoutes = require('./routes/designation.routes');
const officeLocationRoutes = require('./routes/officeLocation.routes');
const employeeMasterRoutes = require('./routes/employeeMaster.routes');
const employeePassportDetailsRoutes = require('./routes/employeePassportDetails.routes');
const employeePriorExperienceRoutes = require('./routes/employeePriorExperience.routes');
const employeeSkillsEmployeeRoutes = require('./routes/employeeSkills.routes');
const employeeFamilyDetailsRoutes = require('./routes/employeeFamilyDetails.routes');
const employeeInsuranceDetailsRoutes = require('./routes/employeeInsuranceDetails.routes');
const employeeChildrenDetailsRoutes = require('./routes/employeeChildrenDetails.routes'); 
const employeeBankAccountDetailsRoutes = require('./routes/employeeBankAccountDetails.routes');
const employeeReferencesRoutes = require('./routes/employeeReferences.routes');
const employeeDocumentChecklistRoutes = require('./routes/employeeDocumentChecklist.routes');
const onboardingToEmployeeConversionRoutes = require('./routes/onboardingToEmployeeConversion.routes');
const employeeManagementRoutes = require('./routes/employeeManagement.routes');
const employeeRoleRoutes = require('./routes/employeeRole.routes');
const employeeStatusHistoryRoutes = require('./routes/employeeStatusHistory.routes'); 


const employeeTaskRoutes = require('./routes/employeeTask.routes');
const employeeTaskCommentRoutes = require('./routes/employeeTaskComment.routes');
const employeeLeaveRequestRoutes = require('./routes/employeeLeaveRequest.routes');

//Admin routes 
const adminRoutes = require('./routes/admin.routes');

app.use(cors());
app.use(express.json()); 
app.use(morgan('dev'));

// ✅ FIXED: Serve static files from uploads folder (outside backend project)
// This allows images to be accessible via URL like EuryFox project
const PROJECT_ROOT = process.cwd();
const UPLOADS_ROOT = path.join(PROJECT_ROOT, '..', 'uploads'); // uploads folder at root level

// app.use('/hrms/uploads', express.static(UPLOADS_ROOT, {
//   setHeaders: (res) => {
//     res.setHeader("Access-Control-Allow-Origin", "*"); 
//     res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
//   }
// }));

console.log('📁 Uploads directory:', UPLOADS_ROOT);
console.log('🌐 Images accessible at: http://localhost:3000/hrms/uploads/...');


// Employee routes
app.use('/hrms', departmentRoutes);
app.use('/hrms', designationRoutes);
app.use('/hrms', officeLocationRoutes);
app.use('/hrms', employeeMasterRoutes);
app.use('/hrms', employeePassportDetailsRoutes);
app.use('/hrms', employeePriorExperienceRoutes);
app.use('/hrms', employeeSkillsEmployeeRoutes);
app.use('/hrms', employeeFamilyDetailsRoutes);
app.use('/hrms', employeeInsuranceDetailsRoutes);
app.use('/hrms', employeeChildrenDetailsRoutes);
app.use('/hrms', employeeBankAccountDetailsRoutes);
app.use('/hrms', employeeReferencesRoutes);
app.use('/hrms', employeeDocumentChecklistRoutes);
app.use('/hrms', onboardingToEmployeeConversionRoutes);
app.use('/hrms', employeeManagementRoutes);
app.use('/hrms', employeeRoleRoutes);
app.use('/hrms', employeeStatusHistoryRoutes);

app.use('/hrms', employeeTaskRoutes);
app.use('/hrms', employeeTaskCommentRoutes);
app.use('/hrms', employeeLeaveRequestRoutes);

//admin route
app.use('/hrms', adminRoutes);


module.exports = app;









































// const express = require('express');
// const path = require('path');
// const app = express();
// const cors = require('cors');
// const morgan = require('morgan');


// // Employee routes
// const departmentRoutes = require('./routes/department.routes');
// const designationRoutes = require('./routes/designation.routes');
// const officeLocationRoutes = require('./routes/officeLocation.routes');
// const employeeMasterRoutes = require('./routes/employeeMaster.routes');
// const employeePassportDetailsRoutes = require('./routes/employeePassportDetails.routes');
// const employeePriorExperienceRoutes = require('./routes/employeePriorExperience.routes');
// const employeeSkillsEmployeeRoutes = require('./routes/employeeSkills.routes');
// const employeeFamilyDetailsRoutes = require('./routes/employeeFamilyDetails.routes');
// const employeeInsuranceDetailsRoutes = require('./routes/employeeInsuranceDetails.routes');
// const employeeChildrenDetailsRoutes = require('./routes/employeeChildrenDetails.routes'); 
// const employeeBankAccountDetailsRoutes = require('./routes/employeeBankAccountDetails.routes');
// const employeeReferencesRoutes = require('./routes/employeeReferences.routes');
// const employeeDocumentChecklistRoutes = require('./routes/employeeDocumentChecklist.routes');
// const onboardingToEmployeeConversionRoutes = require('./routes/onboardingToEmployeeConversion.routes');
// const employeeManagementRoutes = require('./routes/employeeManagement.routes');
// const employeeRoleRoutes = require('./routes/employeeRole.routes');
// const employeeStatusHistoryRoutes = require('./routes/employeeStatusHistory.routes'); 

// //Admin routes 
// const adminRoutes = require('./routes/admin.routes');

// app.use(cors());
// app.use(express.json()); 
// app.use(morgan('dev'));

// app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); 


// // Employee routes
// app.use('/hrms', departmentRoutes);
// app.use('/hrms', designationRoutes);
// app.use('/hrms', officeLocationRoutes);
// app.use('/hrms', employeeMasterRoutes);
// app.use('/hrms', employeePassportDetailsRoutes);
// app.use('/hrms', employeePriorExperienceRoutes);
// app.use('/hrms', employeeSkillsEmployeeRoutes);
// app.use('/hrms', employeeFamilyDetailsRoutes);
// app.use('/hrms', employeeInsuranceDetailsRoutes);
// app.use('/hrms', employeeChildrenDetailsRoutes);
// app.use('/hrms', employeeBankAccountDetailsRoutes);
// app.use('/hrms', employeeReferencesRoutes);
// app.use('/hrms', employeeDocumentChecklistRoutes);
// app.use('/hrms', onboardingToEmployeeConversionRoutes);
// app.use('/hrms', employeeManagementRoutes);
// app.use('/hrms', employeeRoleRoutes);
// app.use('/hrms', employeeStatusHistoryRoutes);

// //admin route
// app.use('/hrms', adminRoutes);


// module.exports = app;      