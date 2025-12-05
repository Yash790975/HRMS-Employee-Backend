const OfficeLocation = require('../models/OfficeLocation')
// const CustomError = require('../../exceptions/CustomError');
const CustomError = require('../exceptions/CustomError')

// Add new office location
const addOfficeLocation = async (data) => {
  // const officeLocation = await OfficeLocation.findByPk(data.id);
  // if (!officeLocation) {
  //   throw new CustomError('Office location not found', 404);
  // }
  return await OfficeLocation.create(data); 
}; 

// Update existing office location
const updateOfficeLocation = async (data) => {
  const officeLocation = await OfficeLocation.findByPk(data.id);
  if (!officeLocation) {
    throw new CustomError('Office location not found', 404);
  }

  await officeLocation.update(data);   
  return officeLocation;
};

// Delete office location
const deleteOfficeLocation = async (id) => {
  const deletedCount = await OfficeLocation.destroy({
    where: { id }
  });
  if (deletedCount === 0) {
    throw new CustomError('Office location not found', 404);
  }
};

// Get all office locations
const getAllOfficeLocations = async () => {

  
  return await OfficeLocation.findAll({
    order: [['city', 'ASC']]
  });
};

// Get office location by ID
const getOfficeLocationById = async (id) => {
  const officeLocation = await OfficeLocation.findByPk(id);
  if (!officeLocation) {
    throw new CustomError('Office location not found', 404);
  }
  return officeLocation;
};

module.exports = {
  addOfficeLocation,
  updateOfficeLocation,
  deleteOfficeLocation,
  getAllOfficeLocations,
  getOfficeLocationById
};