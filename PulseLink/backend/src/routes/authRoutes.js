const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/register/donor', authController.registerDonor);
router.post('/register/hospital', authController.registerHospital);
router.post('/login', authController.login);
router.get('/me', authenticate, authController.getMe);
router.put('/password', authenticate, authController.updatePassword);

module.exports = router;
