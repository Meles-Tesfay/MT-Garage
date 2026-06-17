const Customer = require('../models/Customer');
const Employee = require('../models/Employee');
const Order = require('../models/Order');

exports.getStats = async (req, res) => {
    try {
        const totalCustomers = await Customer.countDocuments();
        const totalEmployees = await Employee.countDocuments();

        // Calculate total vehicles
        const vehicleStats = await Customer.aggregate([
            { $project: { vehicleCount: { $size: "$vehicles" } } },
            { $group: { _id: null, totalVehicles: { $sum: "$vehicleCount" } } }
        ]);
        const totalVehicles = vehicleStats.length > 0 ? vehicleStats[0].totalVehicles : 0;

        // Check if garage is open (any active employee)
        const activeEmployeeCount = await Employee.countDocuments({ active: true });
        const isGarageOpen = activeEmployeeCount > 0;

        // --- Financial Stats ---
        const totalRevenueStats = await Order.aggregate([
            { $match: { status: 'Completed' } },
            { $group: { _id: null, total: { $sum: "$totalPrice" } } }
        ]);
        const totalRevenue = totalRevenueStats.length > 0 ? totalRevenueStats[0].total : 0;

        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const monthlyRevenueStats = await Order.aggregate([
            { $match: { status: 'Completed', updatedAt: { $gte: startOfMonth } } },
            { $group: { _id: null, total: { $sum: "$totalPrice" } } }
        ]);
        const monthlyRevenue = monthlyRevenueStats.length > 0 ? monthlyRevenueStats[0].total : 0;

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const dailyRevenueStats = await Order.aggregate([
            { $match: { status: 'Completed', updatedAt: { $gte: startOfDay } } },
            { $group: { _id: null, total: { $sum: "$totalPrice" } } }
        ]);
        const dailyRevenue = dailyRevenueStats.length > 0 ? dailyRevenueStats[0].total : 0;

        const recentCompleted = await Order.find({ status: 'Completed' })
            .sort({ updatedAt: -1 })
            .limit(5)
            .select('title totalPrice updatedAt customer vehicleSnapshot')
            .populate('customer', 'firstName lastName');

        // 5. My Active Jobs — use MongoDB _id from JWT (req.user.id)
        let myActiveOrders = [];
        let myCompletedOrders = [];
        let customerId = null;
        let myVehicles = [];

        if (req.user && req.user.id) {
            const userId = req.user.id;
            const role = req.user.role;

            if (role && role !== 'Customer') {
                // It's an employee — find by _id
                myActiveOrders = await Order.find({
                    employee: userId,
                    status: { $nin: ['Completed', 'Cancelled'] }
                })
                .sort({ updatedAt: -1 })
                .select('title status vehicleSnapshot customer estimatedTime dates')
                .populate('customer', 'firstName lastName');

                myCompletedOrders = await Order.find({
                    employee: userId,
                    status: { $in: ['Completed', 'Cancelled'] }
                })
                .sort({ updatedAt: -1 })
                .limit(10)
                .select('title status vehicleSnapshot customer updatedAt totalPrice')
                .populate('customer', 'firstName lastName');
            } else {
                // It's a customer — find by _id
                const customer = await Customer.findById(userId);
                if (customer) {
                    customerId = customer._id;
                    myVehicles = customer.vehicles || [];

                    myActiveOrders = await Order.find({
                        customer: customer._id,
                        status: { $nin: ['Completed', 'Cancelled'] }
                    })
                    .sort({ updatedAt: -1 })
                    .select('title status vehicleSnapshot estimatedTime dates totalPrice');

                    myCompletedOrders = await Order.find({
                        customer: customer._id,
                        status: { $in: ['Completed', 'Cancelled'] }
                    })
                    .sort({ updatedAt: -1 })
                    .select('title status vehicleSnapshot updatedAt totalPrice');
                }
            }
        }

        res.status(200).json({
            totalCustomers,
            totalEmployees,
            totalVehicles,
            revenue: {
                total: totalRevenue,
                monthly: monthlyRevenue,
                daily: dailyRevenue
            },
            recentCompleted,
            myActiveOrders,
            myCompletedOrders,
            customerId,
            myVehicles,
            isGarageOpen
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ message: 'Server Error fetching stats' });
    }
};
