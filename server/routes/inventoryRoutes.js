const express = require('express');
const router = express.Router();
const { getInventory, createItem, updateItem, deleteItem } = require('../controllers/inventoryController');
const { requireAuth, requireStaff, requireManager, requireAdmin } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', requireStaff, getInventory);
router.post('/', requireManager, createItem);
router.put('/:id', requireManager, updateItem);
router.delete('/:id', requireAdmin, deleteItem);

module.exports = router;
