const Order = require('../models/Order');
const Customer = require('../models/Customer');
const Employee = require('../models/Employee');
const Inventory = require('../models/Inventory');

const parseDateRange = (startDate, endDate) => {
    const start = startDate
        ? new Date(startDate)
        : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    start.setHours(0, 0, 0, 0);

    const end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    return { start, end };
};

exports.getReportSummary = async (req, res) => {
    try {
        const { start, end } = parseDateRange(req.query.startDate, req.query.endDate);

        const completedInRange = await Order.find({
            status: 'Completed',
            updatedAt: { $gte: start, $lte: end },
        })
            .populate('customer', 'firstName lastName')
            .populate('employee', 'firstName lastName')
            .sort({ updatedAt: -1 });

        const revenue = completedInRange.reduce(
            (sum, order) => sum + (order.totalPrice || 0),
            0
        );

        const ordersByStatus = await Order.aggregate([
            { $match: { createdAt: { $gte: start, $lte: end } } },
            { $group: { _id: '$status', count: { $sum: 1 } } },
        ]);

        const statusCounts = ordersByStatus.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
        }, {});

        const employeeUtilization = await Order.aggregate([
            {
                $match: {
                    employee: { $ne: null },
                    createdAt: { $gte: start, $lte: end },
                },
            },
            { $group: { _id: '$employee', totalOrders: { $sum: 1 } } },
            { $sort: { totalOrders: -1 } },
            { $limit: 10 },
        ]);

        const employeeIds = employeeUtilization.map((e) => e._id);
        const employees = await Employee.find({ _id: { $in: employeeIds } }).select(
            'firstName lastName role'
        );
        const employeeMap = Object.fromEntries(
            employees.map((e) => [e._id.toString(), e])
        );

        const utilization = employeeUtilization.map((item) => ({
            employee: employeeMap[item._id.toString()] || { firstName: 'Unknown', lastName: '' },
            totalOrders: item.totalOrders,
        }));

        const inventoryItems = await Inventory.find();
        const inventorySummary = {
            totalParts: inventoryItems.length,
            totalQuantity: inventoryItems.reduce((sum, item) => sum + item.quantity, 0),
            totalSold: inventoryItems.reduce((sum, item) => sum + (item.sold || 0), 0),
            inventoryValue: inventoryItems.reduce(
                (sum, item) => sum + item.sellPrice * item.quantity,
                0
            ),
            lowStockCount: inventoryItems.filter((item) => item.quantity < 5).length,
        };

        const [totalCustomers, totalEmployees, totalVehiclesAgg] = await Promise.all([
            Customer.countDocuments(),
            Employee.countDocuments({ active: true }),
            Customer.aggregate([
                { $project: { vehicleCount: { $size: '$vehicles' } } },
                { $group: { _id: null, total: { $sum: '$vehicleCount' } } },
            ]),
        ]);

        res.status(200).json({
            dateRange: { start, end },
            revenue,
            completedJobsCount: completedInRange.length,
            completedJobs: completedInRange.slice(0, 20),
            statusCounts,
            utilization,
            inventorySummary,
            totals: {
                customers: totalCustomers,
                employees: totalEmployees,
                vehicles: totalVehiclesAgg[0]?.total || 0,
            },
        });
    } catch (error) {
        console.error('Error generating report:', error);
        res.status(500).json({ message: 'Server Error generating report' });
    }
};
