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
        
        // 1. Total Revenue (Sum of ALL completed orders)
        const totalRevenueStats = await Order.aggregate([
            { $match: { status: 'Completed' } },
            { $group: { _id: null, total: { $sum: "$totalPrice" } } }
        ]);
        const totalRevenue = totalRevenueStats.length > 0 ? totalRevenueStats[0].total : 0;

        // 2. Monthly Revenue (Completed orders in current month)
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const monthlyRevenueStats = await Order.aggregate([
            { 
                $match: { 
                    status: 'Completed',
                    updatedAt: { $gte: startOfMonth }
                } 
            },
            { $group: { _id: null, total: { $sum: "$totalPrice" } } }
        ]);
        const monthlyRevenue = monthlyRevenueStats.length > 0 ? monthlyRevenueStats[0].total : 0;

        // 3. Daily Revenue (Completed orders today)
        const startOfDay = new Date();
        startOfDay.setHours(0,0,0,0);
        const dailyRevenueStats = await Order.aggregate([
            { 
                $match: { 
                    status: 'Completed',
                    updatedAt: { $gte: startOfDay }
                } 
            },
            { $group: { _id: null, total: { $sum: "$totalPrice" } } }
        ]);
        const dailyRevenue = dailyRevenueStats.length > 0 ? dailyRevenueStats[0].total : 0;

        // 4. Recent Completed Works
        const recentCompleted = await Order.find({ status: 'Completed' })
            .sort({ updatedAt: -1 })
            .limit(5)
            .select('title totalPrice updatedAt customer vehicleSnapshot')
            .populate('customer', 'firstName lastName');

        // 5. My Active Jobs (For Employees)
        let myActiveOrders = [];
        let myCompletedOrders = [];

        if (req.auth && req.auth.userId) {
            const employee = await Employee.findOne({ clerkId: req.auth.userId });
            const customer = await Customer.findOne({ clerkId: req.auth.userId });
            
            if (employee) {
                myActiveOrders = await Order.find({ 
                    employee: employee._id, 
                    status: { $nin: ['Completed', 'Cancelled'] } 
                })
                .sort({ updatedAt: -1 })
                .select('title status vehicleSnapshot customer estimatedTime dates')
                .populate('customer', 'firstName lastName');

                myCompletedOrders = await Order.find({
                    employee: employee._id,
                    status: { $in: ['Completed', 'Cancelled'] }
                })
                .sort({ updatedAt: -1 })
                .limit(10) // Limit to last 10
                .select('title status vehicleSnapshot customer updatedAt totalPrice')
                .populate('customer', 'firstName lastName');
            } else if (customer) {
                // Logic for Customers
                myActiveOrders = await Order.find({ 
                    customer: customer._id, 
                    status: { $nin: ['Completed', 'Cancelled'] } 
                })
                .sort({ updatedAt: -1 })
                .select('title status vehicleSnapshot estimatedTime dates totalPrice')
                .populate('vehicleSnapshot'); // If populated

                myCompletedOrders = await Order.find({
                    customer: customer._id,
                    status: { $in: ['Completed', 'Cancelled'] }
                })
                .sort({ updatedAt: -1 })
                .select('title status vehicleSnapshot updatedAt totalPrice');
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
            customerId: (await Customer.findOne({ clerkId: req.auth?.userId }))?._id,
            myVehicles: (await Customer.findOne({ clerkId: req.auth?.userId }))?.vehicles || [],
            isGarageOpen
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ message: 'Server Error fetching stats' });
    }
};
