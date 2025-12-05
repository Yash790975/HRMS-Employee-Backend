const Department = require('../models/Department.js')
const CustomError = require('../exceptions/CustomError');
const { Op } = require('sequelize');
 
// Add new department
const addDepartment = async (data) => {
  // Check if department with this name already exists
  const existingDepartment = await Department.findOne({
    where: { name: data.name } 
  });
  if (existingDepartment) {
    throw new CustomError('Department with this name already exists', 400);
  }

  return await Department.create(data);
};

// Update existing department
const updateDepartment = async (data) => {
  const department = await Department.findByPk(data.id);
  if (!department) {
    throw new CustomError('Department not found', 404);
  }

  // Check if new name already exists (if being updated)
  if (data.name && data.name !== department.name) {
    const existingDepartment = await Department.findOne({
      where: {
        name: data.name,
        id: { [Op.ne]: data.id }
      }
    });
    if (existingDepartment) {
      throw new CustomError('Department with this name already exists', 400);
    }
  }

  await department.update(data);
  return department;
};

// Delete department
const deleteDepartment = async (id) => {
  const deletedCount = await Department.destroy({
    where: { id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Department not found', 404);
  }
};

// Get all departments
const getAllDepartments = async () => {
  return await Department.findAll({
    order: [['name', 'ASC']]
  });
};

// Get department by ID
const getDepartmentById = async (id) => {
  const department = await Department.findByPk(id);
  if (!department) {
    throw new CustomError('Department not found', 404);
  }
  return department;
};

module.exports = {
  addDepartment,
  updateDepartment,
  deleteDepartment,
  getAllDepartments,
  getDepartmentById
};