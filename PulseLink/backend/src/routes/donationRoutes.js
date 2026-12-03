const express = require('express');
const router = express.Router();
const donationController = require('../controllers/donationController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.post('/', authorize('admin'), donationController.createDonation);
router.get('/', authorize('admin', 'donor', 'hospital'), donationController.getAllDonations);
router.get('/:id', authorize('admin', 'donor', 'hospital'), donationController.getDonationById);
router.put('/:id', authorize('admin'), donationController.updateDonation);

module.exports = router;
