const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.post('/', authorize('hospital'), requestController.createRequest);
router.get('/', authorize('admin', 'hospital'), requestController.getAllRequests);
router.get('/:id', authorize('admin', 'hospital'), requestController.getRequestById);
router.put('/:id', authorize('admin', 'hospital'), requestController.updateRequest);
router.patch('/:id/status', authorize('admin'), requestController.updateRequestStatus);
router.patch('/:id/cancel', authorize('admin', 'hospital'), requestController.cancelRequest);

module.exports = router;
