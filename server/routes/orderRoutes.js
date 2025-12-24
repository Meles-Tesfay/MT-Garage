const express = require('express');
const router = express.Router();
const { getOrders, createOrder, getOrderById, updateOrder, trackOrder, getCustomerHistory } = require('../controllers/orderController');
const { requireAuth } = require('../middleware/auth');

// Public Route
router.get('/track/:id', trackOrder);

// Protected Routes
router.use(requireAuth);
router.get('/', getOrders);
router.post('/', createOrder);
router.get('/history/:customerId', getCustomerHistory); // New History Route
router.get('/:id', getOrderById);
router.put('/:id', updateOrder);

module.exports = router;
