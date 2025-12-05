const express = require('express');
const validate = require("../middlewares/validation.middleware");
const adminController = require("../controllers/admin.controllers");
const { 
  addAdmin, 
  updateAdmin,
  getAdminById, 
  removeAdmin,
  verifyLogin,
  requestOTP,
  verifyOTP,
  changePassword
} = require("../validations/admin.validation");

const router = express.Router();

router.post('/admin/add', validate(addAdmin), adminController.add);
router.post('/admin/update', validate(updateAdmin), adminController.update);
router.get('/admin/getById/:id', validate(getAdminById), adminController.getById);
router.get('/admin/getAll', adminController.getAll);
router.delete('/admin/:id', validate(removeAdmin), adminController.remove);
router.post('/admin/login', validate(verifyLogin), adminController.verifyLogin);
router.post('/admin/request-otp', validate(requestOTP), adminController.requestOTP);
router.post('/admin/verify-otp', validate(verifyOTP), adminController.verifyOTP);
router.post('/admin/change-password', validate(changePassword), adminController.changePassword);

module.exports = router;