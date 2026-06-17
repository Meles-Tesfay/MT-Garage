const Order = require('../models/Order');
const Employee = require('../models/Employee');

// @desc    Get scheduled orders
// @route   GET /api/orders/scheduled
const getScheduledOrders = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'Scheduled' })
      .populate('customer', 'firstName lastName phone')
      .populate('employee', 'firstName lastName')
      .sort({ 'dates.estimatedCompletion': 1 });

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Hide Completed > 14 days old)
// @route   GET /api/orders
const getOrders = async (req, res) => {
  try {
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    // Query: Show if Status != 'Completed' OR UpdatedAt >= twoWeeksAgo
    const orders = await Order.find({
        $or: [
            { status: { $ne: 'Completed' } },
            { updatedAt: { $gte: twoWeeksAgo } }
        ]
    })
      .populate('customer', 'firstName lastName')
      .populate('employee', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get All Completed Orders for a Customer (History)
// @route   GET /api/orders/history/:customerId
const getCustomerHistory = async (req, res) => {
    try {
        const orders = await Order.find({
            customer: req.params.customerId,
            status: 'Completed'
        })
        .populate('employee', 'firstName lastName')
        .sort({ updatedAt: -1 }); // Newest first

        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new order
// @route   POST /api/orders
const createOrder = async (req, res) => {
  try {
    const { employee } = req.body;
    
    // Create Order
    const order = await Order.create(req.body);

    // If employee assigned, mark as Busy
    if (employee) {
        await Employee.findByIdAndUpdate(employee, { availability: 'Busy' });
    }

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'firstName lastName email phone')
      .populate('employee', 'firstName lastName');
    
    if (!order) {
        return res.status(404).json({ message: 'Order not found' });
    }
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id
const updateOrder = async (req, res) => {
    try {
        const { status, employee } = req.body;
        const oldOrder = await Order.findById(req.params.id);

        if (!oldOrder) return res.status(404).json({ message: 'Order not found' });

        const updatedOrder = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });

        // Handle Availability Logic
        // 1. If Status Changed to Completed -> Free up the employee
        if (status === 'Completed' && oldOrder.status !== 'Completed') {
            const empId = employee || oldOrder.employee;
            if (empId) await Employee.findByIdAndUpdate(empId, { availability: 'Available' });
        }

        // 2. If Status Changed FROM Completed to Active -> Busy the employee
        if (oldOrder.status === 'Completed' && status && status !== 'Completed') {
            const empId = employee || oldOrder.employee;
            if (empId) await Employee.findByIdAndUpdate(empId, { availability: 'Busy' });
        }

        // 3. If Employee Changed -> Free old, Busy new
        if (employee && oldOrder.employee && employee.toString() !== oldOrder.employee.toString()) {
            await Employee.findByIdAndUpdate(oldOrder.employee, { availability: 'Available' });
            if (status !== 'Completed') {
                 await Employee.findByIdAndUpdate(employee, { availability: 'Busy' });
            }
        }
        
        // 4. If Employee Assigned to previously unassigned order
        if (employee && !oldOrder.employee && status !== 'Completed') {
            await Employee.findByIdAndUpdate(employee, { availability: 'Busy' });
        }


        res.status(200).json(updatedOrder);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Track Order Publicly
// @route   GET /api/orders/track/:id
const trackOrder = async (req, res) => {
  try {
    // Only select safe public fields
    const order = await Order.findById(req.params.id)
      .select('title description status vehicleSnapshot dates totalPrice'); // Exclude customer PII
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving order' });
  }
};

module.exports = {
  getOrders,
  getScheduledOrders,
  getCustomerHistory,
  createOrder,
  getOrderById,
  updateOrder,
  trackOrder 
};
