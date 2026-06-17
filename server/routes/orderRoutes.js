const express = require('express');
const router = express.Router();
const {
  getOrders,
  getScheduledOrders,
  createOrder,
  getOrderById,
  updateOrder,
  trackOrder,
  getCustomerHistory,
} = require('../controllers/orderController');
const { requireAuth, requireStaff, requireManager } = require('../middleware/auth');

router.get('/track/:id', trackOrder);

router.use(requireAuth);
router.get('/scheduled', requireStaff, getScheduledOrders);
router.get('/', requireStaff, getOrders);
router.post('/', createOrder);
router.get('/history/:customerId', requireStaff, getCustomerHistory);
router.get('/:id', requireStaff, getOrderById);
router.put('/:id', requireStaff, updateOrder);

module.exports = router;
