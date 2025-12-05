// const Designation = require('../../models/employees/Designation');
const Designation = require('../models/Designation');
const CustomError = require('../exceptions/CustomError');
const { Op } = require('sequelize');

// Add new designation
const addDesignation = async (data) => {
  // Check if designation with this name already exists 
  const existingDesignation = await Designation.findOne({
    where: { name: data.name }
  });
  if (existingDesignation) {
    throw new CustomError('Designation with this name already exists', 400);
  }

  return await Designation.create(data);
};

// Update existing designation
const updateDesignation = async (data) => {
  const designation = await Designation.findByPk(data.id);
  if (!designation) {
    throw new CustomError('Designation not found', 404);
  }

  // Check if new name already exists (if being updated)
  if (data.name && data.name !== designation.name) {
    const existingDesignation = await Designation.findOne({
      where: {
        name: data.name,
        id: { [Op.ne]: data.id }
      }
    });
    if (existingDesignation) {
      throw new CustomError('Designation with this name already exists', 400);
    }
  }

  await designation.update(data);
  return designation;
};

// Delete designation
const deleteDesignation = async (id) => {
  const deletedCount = await Designation.destroy({
    where: { id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Designation not found', 404);
  }
};

// Get all designations
const getAllDesignations = async () => {
  return await Designation.findAll({
    order: [['name', 'ASC']]
  });
};

// Get designation by ID
const getDesignationById = async (id) => {
  const designation = await Designation.findByPk(id);
  if (!designation) {
    throw new CustomError('Designation not found', 404);
  }
  return designation;
};

module.exports = {
  addDesignation,
  updateDesignation,
  deleteDesignation,
  getAllDesignations,
  getDesignationById
};