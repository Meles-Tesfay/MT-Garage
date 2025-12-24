const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

const { requireAuth } = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', requireAuth, dashboardController.getStats);

module.exports = router;
