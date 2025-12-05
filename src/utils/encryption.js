// ===================================================================
// FILE: src/utils/encryption.js (UPDATED FOR BCRYPT)
// ===================================================================

const crypto = require('crypto');
const bcrypt = require('bcrypt');

// Bcrypt configuration
const SALT_ROUNDS = 10;

/**
 * Hash password using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} - Hashed password
 */
const hashPassword = async (password) => {
  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    return hashedPassword;
  } catch (error) {
    console.error('Password Hashing Error:', error);
    throw new Error('Failed to hash password');
  }
};

/**
 * Compare plain password with hashed password
 * @param {string} password - Plain text password
 * @param {string} hashedPassword - Hashed password from database
 * @returns {Promise<boolean>} - True if passwords match
 */
const comparePassword = async (password, hashedPassword) => {
  try {
    const isMatch = await bcrypt.compare(password, hashedPassword);
    return isMatch;
  } catch (error) {
    console.error('Password Comparison Error:', error);
    throw new Error('Failed to compare password');
  }
};

/**
 * Generate a unique admin key (still used for additional security layer)
 * @returns {string} - Random 32-byte hex string
 */
const generateAdminKey = () => {
  return crypto.randomBytes(32).toString('hex');
};

// ===================================================================
// LEGACY ENCRYPTION METHODS (Keep for backward compatibility if needed)
// ===================================================================

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16;

const encryptPassword = (password, adminKey) => {
  try {
    const globalKey = process.env.ADMIN_ENCRYPTION_KEY;
    if (!globalKey) {
      throw new Error('ADMIN_ENCRYPTION_KEY is not defined in environment variables');
    }

    const combinedKey = crypto
      .createHash('sha256')
      .update(globalKey + adminKey)
      .digest();

    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, combinedKey, iv);

    let encrypted = cipher.update(password, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return iv.toString('hex') + ':' + encrypted;
  } catch (error) {
    console.error('Encryption Error:', error);
    throw new Error('Failed to encrypt password');
  }
};

const decryptPassword = (encryptedPassword, adminKey) => {
  try {
    const globalKey = process.env.ADMIN_ENCRYPTION_KEY;
    if (!globalKey) {
      throw new Error('ADMIN_ENCRYPTION_KEY is not defined in environment variables');
    }

    const parts = encryptedPassword.split(':');
    if (parts.length !== 2) {
      throw new Error('Invalid encrypted password format');
    }

    const iv = Buffer.from(parts[0], 'hex');
    const encryptedData = parts[1];

    const combinedKey = crypto
      .createHash('sha256')
      .update(globalKey + adminKey)
      .digest();

    const decipher = crypto.createDecipheriv(ALGORITHM, combinedKey, iv);

    let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (error) {
    console.error('Decryption Error:', error);
    throw new Error('Failed to decrypt password');
  }
};

module.exports = {
  // Primary methods (Bcrypt)
  hashPassword,
  comparePassword,
  generateAdminKey,
  // Legacy methods (keep for backward compatibility)
  encryptPassword,
  decryptPassword
};




























































// // ===================================================================
// // FILE: src/utils/encryption.js
// // ===================================================================

// const crypto = require('crypto');

// // Algorithm for encryption
// const ALGORITHM = 'aes-256-cbc';
// const IV_LENGTH = 16; // AES block size

// /**
//  * Encrypt password using global key + admin-specific key
//  * @param {string} password - Plain text password
//  * @param {string} adminKey - Admin-specific encryption key
//  * @returns {string} - Encrypted password in format: iv:encryptedData
//  */
// const encryptPassword = (password, adminKey) => {
//   try {
//     // Combine global key with admin key for enhanced security
//     const globalKey = process.env.ADMIN_ENCRYPTION_KEY;
//     if (!globalKey) {
//       throw new Error('ADMIN_ENCRYPTION_KEY is not defined in environment variables');
//     }

//     // Create a combined key by hashing global key + admin key
//     const combinedKey = crypto
//       .createHash('sha256')
//       .update(globalKey + adminKey)
//       .digest();

//     // Generate random initialization vector
//     const iv = crypto.randomBytes(IV_LENGTH);

//     // Create cipher
//     const cipher = crypto.createCipheriv(ALGORITHM, combinedKey, iv);

//     // Encrypt the password
//     let encrypted = cipher.update(password, 'utf8', 'hex');
//     encrypted += cipher.final('hex');

//     // Return IV + encrypted data (we need IV for decryption)
//     return iv.toString('hex') + ':' + encrypted;
//   } catch (error) {
//     console.error('Encryption Error:', error);
//     throw new Error('Failed to encrypt password');
//   }
// };

// /**
//  * Decrypt password using global key + admin-specific key
//  * @param {string} encryptedPassword - Encrypted password in format: iv:encryptedData
//  * @param {string} adminKey - Admin-specific encryption key
//  * @returns {string} - Decrypted plain text password
//  */
// const decryptPassword = (encryptedPassword, adminKey) => {
//   try {
//     const globalKey = process.env.ADMIN_ENCRYPTION_KEY;
//     if (!globalKey) {
//       throw new Error('ADMIN_ENCRYPTION_KEY is not defined in environment variables');
//     }

//     // Split IV and encrypted data
//     const parts = encryptedPassword.split(':');
//     if (parts.length !== 2) {
//       throw new Error('Invalid encrypted password format');
//     }

//     const iv = Buffer.from(parts[0], 'hex');
//     const encryptedData = parts[1];

//     // Create the same combined key used for encryption
//     const combinedKey = crypto
//       .createHash('sha256')
//       .update(globalKey + adminKey)
//       .digest();

//     // Create decipher
//     const decipher = crypto.createDecipheriv(ALGORITHM, combinedKey, iv);

//     // Decrypt the password
//     let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
//     decrypted += decipher.final('utf8');

//     return decrypted;
//   } catch (error) {
//     console.error('Decryption Error:', error);
//     throw new Error('Failed to decrypt password');
//   }
// };

// /**
//  * Generate a unique admin key
//  * @returns {string} - Random 32-byte hex string
//  */
// const generateAdminKey = () => {
//   return crypto.randomBytes(32).toString('hex');
// };

// /**
//  * Hash password using bcrypt (alternative method - more secure for storing passwords)
//  * Install: npm install bcrypt
//  * Uncomment this section if you want to use bcrypt instead
//  */
// // const bcrypt = require('bcrypt');
// // const SALT_ROUNDS = 10;
// //
// // const hashPassword = async (password) => {
// //   return await bcrypt.hash(password, SALT_ROUNDS);
// // };
// //
// // const comparePassword = async (password, hashedPassword) => {
// //   return await bcrypt.compare(password, hashedPassword);
// // };

// module.exports = {
//   encryptPassword,
//   decryptPassword,
//   generateAdminKey,
//   // hashPassword,      // Uncomment if using bcrypt
//   // comparePassword    // Uncomment if using bcrypt
// };