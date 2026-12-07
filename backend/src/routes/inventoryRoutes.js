const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', authorize('admin', 'hospital'), inventoryController.getAllInventory);
router.post('/', authorize('admin', 'hospital'), inventoryController.addInventory);
router.put('/:id', authorize('admin', 'hospital'), inventoryController.updateInventory);

module.exports = router;
