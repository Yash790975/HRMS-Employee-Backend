// ===================================================================
// FILE: src/services/admin.service.js (UPDATED FOR BCRYPT)
// ===================================================================
const statusCode = require("../enums/statusCode");
const CustomError = require("../exceptions/CustomError"); 
const Admin = require("../models/Admin"); 
const nodemailer = require('nodemailer');
const { hashPassword, comparePassword, generateAdminKey } = require("../utils/encryption");
const { Op } = require('sequelize');

const otpStore = {};

const add = async (data) => {
  try {
    // Check if admin with email already exists
    const existing = await Admin.findOne({ where: { email: data.email } });
    if (existing) {
      throw new CustomError("Admin with this email already exists", statusCode.BAD_REQUEST);
    }

    // Generate admin key (for additional security/identification)
    const adminKey = generateAdminKey();
    data.passkey = adminKey;

    // Store temp password before hashing (to send in email)
    const tempPassword = data.password;
    
    // Hash password using bcrypt
    data.password = await hashPassword(data.password);

    // Create admin
    const admin = await Admin.create(data);

    // Convert to plain object and remove key
    const adminData = admin.toJSON();
    adminData.passkey = "";

    // Send welcome email with temporary password
    const subject = 'Welcome to Cyber Instant HRMS Admin Panel';
    const text = `
Hello ${data.name || ''},

Your admin account has been created for Cyber Instant HRMS Admin Panel.

Your login credentials are:

Email: ${data.email}
Temporary Password: ${tempPassword}

Please login and change your password immediately.

Thank you,
Cyber Instant HRMS Team
    `;

    try {
      await sendEmail(data.email, subject, text);
    } catch (err) {
      throw new CustomError("Failed to send welcome email. Please try again.", statusCode.INTERNAL_SERVER_ERROR);
    }

    return adminData;
  } catch (error) {
    throw new CustomError(error.message || "Failed to add admin", statusCode.INTERNAL_SERVER_ERROR);
  }
};

const update = async (data) => {
  try {
    const id = data.id;

    // Find admin by ID
    const admin = await Admin.findByPk(id);
    if (!admin) {
      throw new CustomError("Admin not found", statusCode.NOT_FOUND);
    }

    // Check email conflict if email is being updated
    if (data.email && data.email !== admin.email) {
      const conflict = await Admin.findOne({
        where: {
          id: { [Op.ne]: id },
          email: data.email
        }
      });
      if (conflict) {
        throw new CustomError("Another admin with this email already exists", statusCode.BAD_REQUEST);
      }
      admin.email = data.email;
    }

    // Update name if provided
    if (data.name) {
      admin.name = data.name;
    }

    // Update password if provided (hash with bcrypt)
    if (data.password) {
      admin.password = await hashPassword(data.password);
    }

    // Save changes
    await admin.save();

    // Return admin data without sensitive info
    const updatedAdmin = admin.toJSON();
    updatedAdmin.passkey = "";
    delete updatedAdmin.password;
    return updatedAdmin;
  } catch (error) {
    throw new CustomError(error.message || "Failed to update admin", statusCode.INTERNAL_SERVER_ERROR);
  }
};

const remove = async (id) => {
  try {
    const admin = await Admin.findByPk(id);
    if (!admin) {
      throw new CustomError("Admin not found", statusCode.NOT_FOUND);
    }

    await admin.destroy();
    return admin;
  } catch (error) {
    throw new CustomError(error.message || "Failed to delete admin", statusCode.INTERNAL_SERVER_ERROR);
  }
};

const getById = async (id) => {
  try {
    const admin = await Admin.findByPk(id, {
      attributes: { exclude: ['password', 'passkey'] }
    });

    if (!admin) {
      throw new CustomError("Admin not found", statusCode.NOT_FOUND);
    }

    return admin;
  } catch (error) {
    throw new CustomError(error.message || "Failed to fetch admin", statusCode.INTERNAL_SERVER_ERROR);
  }
};

const getAll = async () => {
  try {
    const admins = await Admin.findAll({
      attributes: { exclude: ['password', 'passkey'] },
      order: [['createdAt', 'DESC']]
    });

    return admins;
  } catch (error) {
    throw new CustomError(error.message || "Failed to fetch admins", statusCode.INTERNAL_SERVER_ERROR);
  }
};

const verifyLogin = async (email, password) => {
  try {
    if (!email || !password) {
      throw new CustomError("Email and password are required", statusCode.BAD_REQUEST);
    }

    // Find admin by email
    const admin = await Admin.findOne({ where: { email } });
    if (!admin) {
      throw new CustomError("Invalid email or password", statusCode.UNAUTHORIZED);
    }

    console.log("Login attempt for:", email);

    // Compare password using bcrypt
    const isPasswordValid = await comparePassword(password, admin.password);
    
    if (!isPasswordValid) {
      throw new CustomError("Invalid email or password", statusCode.UNAUTHORIZED);
    }

    console.log("Login successful for:", email);

    // Return admin without sensitive data
    const adminData = admin.toJSON();
    delete adminData.password;
    delete adminData.passkey;

    return adminData;
  } catch (error) {
    console.log("Login Error:", error.message);
    throw new CustomError(error.message || "Login failed", statusCode.INTERNAL_SERVER_ERROR);
  }
};

const requestOTP = async (email) => {
  try {
    if (!email) {
      throw new CustomError("Email is required.", statusCode.BAD_REQUEST);
    }

    const admin = await Admin.findOne({ where: { email } });
    if (!admin) {
      throw new CustomError("No admin is registered with this email address.", statusCode.UNAUTHORIZED);
    }

    const otp = generateOTP();
    otpStore[email] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 }; // 5 minutes expiry

    const subject = 'Password Reset OTP for Cyber Instant HRMS Admin Panel';
    const text = `
Hello,

We received a request to reset the password for your Cyber Instant HRMS Admin Panel account.

Your One-Time Password (OTP) for password reset is: ${otp}

This OTP is valid for the next 5 minutes. Please do not share it with anyone.

If you did not request a password reset, please ignore this email.

Thank you,
Cyber Instant HRMS Team
    `;

    try {
      await sendEmail(email, subject, text);
    } catch (err) {
      throw new CustomError("Failed to send OTP email. Please try again.", statusCode.INTERNAL_SERVER_ERROR);
    }

    return `OTP has been sent successfully to the email: ${email}.`;
  } catch (error) {
    throw new CustomError(error.message || "Failed to send OTP.", statusCode.INTERNAL_SERVER_ERROR);
  }
};

const verifyOTP = async (email, otp) => {
  try {
    if (!email || !otp) {
      throw new CustomError("Both email and OTP are required.", statusCode.BAD_REQUEST);
    }

    const record = otpStore[email];
    if (!record) throw new CustomError("OTP not found. Please request a new one.", statusCode.BAD_REQUEST);
    if (record.expiresAt < Date.now()) throw new CustomError("OTP has expired. Please request a new one.", statusCode.BAD_REQUEST);
    if (record.otp != otp) throw new CustomError("Invalid OTP. Please try again.", statusCode.BAD_REQUEST);

    return `OTP has been successfully verified for the email: ${email}.`;
  } catch (error) {
    throw new CustomError(error.message || "Failed to verify OTP.", statusCode.INTERNAL_SERVER_ERROR);
  }
};

const changePassword = async (email, newPassword, otp) => {
  try {
    if (!email || !newPassword || !otp) {
      throw new CustomError("Email, OTP, and new password are all required.", statusCode.BAD_REQUEST);
    }

    const record = otpStore[email];
    if (!record) throw new CustomError("OTP not found. Please request a new one.", statusCode.BAD_REQUEST);
    if (record.expiresAt < Date.now()) throw new CustomError("OTP has expired. Please request a new one.", statusCode.BAD_REQUEST);
    if (record.otp != otp) throw new CustomError("Invalid OTP. Please try again.", statusCode.BAD_REQUEST);

    const admin = await Admin.findOne({ where: { email } });
    if (!admin) throw new CustomError("Admin not found with this email address.", statusCode.NOT_FOUND);

    // Hash new password using bcrypt
    admin.password = await hashPassword(newPassword);
    await admin.save();

    delete otpStore[email];

    return "Password has been changed successfully.";
  } catch (error) {
    throw new CustomError(error.message || "Failed to change password.", statusCode.INTERNAL_SERVER_ERROR);
  }
};

// Helper functions
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000);
}

const transporter = nodemailer.createTransport({
  host: 'smtpout.secureserver.net',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendEmail(email, subject, text) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: subject,
    text: text,
    html: `<p>${text.replace(/\n/g, '<br>')}</p>`
  };

  await transporter.sendMail(mailOptions);
}

module.exports = { 
  add,
  update,
  remove,
  getById,
  getAll,
  verifyLogin,
  requestOTP,
  verifyOTP,
  changePassword
};


























































