const Review = require('../models/Review');
const Customer = require('../models/Customer');

// @desc    Create a new review
// @route   POST /api/reviews
// @access  Private (Customer)
const createReview = async (req, res) => {
    try {
        const { rating, comment, displayName } = req.body;
        
        // Ensure req.auth exists
        if (!req.auth || !req.auth.userId) {
            console.error("No auth user found in request");
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const clerkId = req.auth.userId;

        const customer = await Customer.findOne({ clerkId });
        if (!customer) {
            console.error(`Customer not found for Clerk ID: ${clerkId}`);
            // Fallback: If we really want to allow reviews from users without profiles (e.g. admins testing?), 
            // we would need to relax the schema. But for now, returning a clear error is better.
            return res.status(404).json({ message: 'Your customer profile was not found. Please refresh the page to sync your account.' });
        }

        // Optional: Find their primary vehicle to display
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
            .sort({ rating: -1, createdAt: -1 }) // Highest rating, then newest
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
        const clerkId = req.auth.userId;
        const customer = await Customer.findOne({ clerkId });
        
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

// @desc    Get review statistics (count, avg, recent reviewers)
// @route   GET /api/reviews/stats
// @access  Public
const getReviewStats = async (req, res) => {
    try {
        const totalReviews = await Review.countDocuments({ isVisible: true });
        
        // Get 4 most recent reviewers for the avatar stack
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
