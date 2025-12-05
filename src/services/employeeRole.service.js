const EmployeeRole = require('../models/EmployeeRole');
const CustomError = require('../exceptions/CustomError');
const { Op } = require('sequelize');

// Add new employee role
const addEmployeeRole = async (data) => {
  // Check if role with this name already exists
  const existingRole = await EmployeeRole.findOne({
    where: { role_name: data.role_name }
  }); 
  if (existingRole) {
    throw new CustomError('Employee role with this name already exists', 400);
  }

  return await EmployeeRole.create(data);
};

// Update existing employee role
const updateEmployeeRole = async (data) => {
  const role = await EmployeeRole.findByPk(data.role_id);
  if (!role) {
    throw new CustomError('Employee role not found', 404);
  }

  // Check if new name already exists (if being updated)
  if (data.role_name && data.role_name !== role.role_name) {
    const existingRole = await EmployeeRole.findOne({
      where: {
        role_name: data.role_name,
        role_id: { [Op.ne]: data.role_id }
      }
    });
    if (existingRole) {
      throw new CustomError('Employee role with this name already exists', 400);
    }
  }

  await role.update(data);
  return role;
};

// Delete employee role
const deleteEmployeeRole = async (role_id) => {
  const deletedCount = await EmployeeRole.destroy({
    where: { role_id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Employee role not found', 404);
  }
};

// Get all employee roles
const getAllEmployeeRoles = async () => {
  return await EmployeeRole.findAll({
    
    order: [['role_name', 'ASC']]
  });
  
};

// console.log(getAllEmployeeRoles)

// Get employee role by ID
const getEmployeeRoleById = async (role_id) => {
  const role = await EmployeeRole.findByPk(role_id);
  if (!role) {
    throw new CustomError('Employee role not found', 404);
  }
  return role;
};

module.exports = {
  addEmployeeRole,
  updateEmployeeRole,
  deleteEmployeeRole,
  getAllEmployeeRoles,
  getEmployeeRoleById
};