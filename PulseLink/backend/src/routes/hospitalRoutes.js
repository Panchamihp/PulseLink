const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospitalController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// Hospital self routes
router.get('/me', authorize('hospital'), hospitalController.getMyProfile);
router.put('/me', authorize('hospital'), hospitalController.updateMyProfile);
router.get('/me/requests', authorize('hospital'), hospitalController.getMyRequests);
router.get('/me/inventory', authorize('hospital'), hospitalController.getMyInventory);

// Admin routes
router.get('/', authorize('admin'), hospitalController.getAllHospitals);
router.get('/:id', authorize('admin'), hospitalController.getHospitalById);
router.patch('/:id/verify', authorize('admin'), hospitalController.verifyHospital);

module.exports = router;
