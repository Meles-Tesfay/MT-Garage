const express = require('express');
const router = express.Router();
const { getCustomers, createCustomer, getCustomerById, updateCustomer, deleteCustomer } = require('../controllers/customerController');
const { requireAuth } = require('../middleware/auth');

// Protected routes
router.use(requireAuth);

router.get('/', getCustomers);
router.post('/', createCustomer);
router.get('/:id', getCustomerById);
router.put('/:id', updateCustomer);
router.delete('/:id', deleteCustomer); // Delete Route

module.exports = router;
