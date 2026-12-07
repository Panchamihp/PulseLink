const express = require('express');
const router = express.Router();
const donorController = require('../controllers/donorController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// Donor self routes
router.get('/me', authorize('donor'), donorController.getMyProfile);
router.put('/me', authorize('donor'), donorController.updateMyProfile);
router.patch('/me/availability', authorize('donor'), donorController.updateAvailability);
router.get('/me/donations', authorize('donor'), donorController.getMyDonations);
router.get('/me/requests', authorize('donor'), donorController.getMyRequests);

// Admin routes
router.get('/', authorize('admin'), donorController.getAllDonors);
router.get('/:id', authorize('admin'), donorController.getDonorById);
router.patch('/:id/status', authorize('admin'), donorController.updateDonorStatus);

module.exports = router;
