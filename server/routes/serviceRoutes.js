const express = require('express');
const router = express.Router();
const { getServices, createService } = require('../controllers/serviceController');
const { requireAuth } = require('../middleware/auth');

// Public read access for services? Maybe. For now protect everything as it's an internal tool.
router.get('/', getServices);
router.post('/', requireAuth, createService);

module.exports = router;
