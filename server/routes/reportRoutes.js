const express = require('express');
const router = express.Router();
const { getReportSummary } = require('../controllers/reportController');
const { requireAuth, requireManager } = require('../middleware/auth');

router.get('/summary', requireAuth, requireManager, getReportSummary);

module.exports = router;
