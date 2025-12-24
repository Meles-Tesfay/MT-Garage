const express = require('express');
const router = express.Router();
const { syncEmployee, getEmployees, createEmployee, updateEmployee, deleteEmployee, closeGarage, openGarage } = require('../controllers/employeeController');
const { requireAuth, requireAdmin, requireEmployee } = require('../middleware/auth');

// Public/Shared Sync
router.post('/sync', requireAuth, syncEmployee);

// Employee/Staff View
router.get('/', requireAuth, requireEmployee, getEmployees);

// Admin-Only Sensitive Operations
router.post('/', requireAuth, requireAdmin, createEmployee);
router.put('/:id', requireAuth, requireAdmin, updateEmployee); 
router.delete('/:id', requireAuth, requireAdmin, deleteEmployee); 
router.post('/close-garage', requireAuth, requireAdmin, closeGarage); 
router.post('/open-garage', requireAuth, requireAdmin, openGarage); 

module.exports = router;
