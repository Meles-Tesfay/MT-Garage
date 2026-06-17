const express = require('express');
const router = express.Router();
const {
  getMyProfile,
  getCustomers,
  createCustomer,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} = require('../controllers/customerController');
const { requireAuth, requireStaff, requireAdmin } = require('../middleware/auth');

router.use(requireAuth);

router.get('/me', getMyProfile); // must be BEFORE /:id
router.get('/', requireStaff, getCustomers);
router.post('/', requireStaff, createCustomer);
router.get('/:id', requireStaff, getCustomerById);
router.put('/:id', requireStaff, updateCustomer);
router.delete('/:id', requireAdmin, deleteCustomer);

module.exports = router;
