const Review = require('../models/Review');
const Customer = require('../models/Customer');

// @desc    Create a new review
// @route   POST /api/reviews
// @access  Private (Customer)
const createReview = async (req, res) => {
    try {
        const { rating, comment, displayName } = req.body;

        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const customer = await Customer.findById(req.user.id);
        if (!customer) {
            return res.status(404).json({ message: 'Your customer profile was not found.' });
        }

        let carModel = "Valued Customer";
        if (customer.vehicles && customer.vehicles.length > 0) {
            carModel = `${customer.vehicles[0].make} ${customer.vehicles[0].model} Owner`;
        }

        const review = await Review.create({
            customer: customer._id,
            displayName: displayName || customer.firstName,
            rating,
            comment,
            carModel
        });

        res.status(201).json(review);
    } catch (error) {
        console.error("Error creating review:", error);
        res.status(500).json({ message: 'Server error creating review' });
    }
};

// @desc    Get top 10 highest rated recent reviews
// @route   GET /api/reviews/top
// @access  Public
const getTopReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ isVisible: true })
            .sort({ rating: -1, createdAt: -1 })
            .limit(10);
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching reviews' });
    }
};

// @desc    Get reviews by the current customer
// @route   GET /api/reviews/my
// @access  Private (Customer)
const getMyReviews = async (req, res) => {
    try {
        const customer = await Customer.findById(req.user.id);
        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        const reviews = await Review.find({ customer: customer._id })
            .sort({ createdAt: -1 });

        res.json(reviews);
    } catch (error) {
        console.error("Error fetching my reviews:", error);
        res.status(500).json({ message: 'Server error fetching reviews' });
    }
};

// @desc    Get review statistics
// @route   GET /api/reviews/stats
// @access  Public
const getReviewStats = async (req, res) => {
    try {
        const totalReviews = await Review.countDocuments({ isVisible: true });

        const recentReviews = await Review.find({ isVisible: true })
            .sort({ createdAt: -1 })
            .limit(4)
            .select('displayName');

        res.json({
            totalReviews,
            recentReviewers: recentReviews.map(r => r.displayName)
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stats' });
    }
};

module.exports = {
    createReview,
    getTopReviews,
    getMyReviews,
    getReviewStats
};
