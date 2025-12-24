const express = require('express');
const router = express.Router();
const { createReview, getTopReviews, getMyReviews, getReviewStats } = require('../controllers/reviewController');
const { requireAuth } = require('../middleware/auth');

router.post('/', requireAuth, createReview);
router.get('/my', requireAuth, getMyReviews);
router.get('/stats', getReviewStats);
router.get('/top', getTopReviews);

module.exports = router;
