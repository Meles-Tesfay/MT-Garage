const Employee = require('../models/Employee');

// @desc    Sync Clerk User to DB
// @route   POST /api/employees/sync
const Customer = require('../models/Customer');

// @desc    Sync Clerk User to DB (Handles both Employees and Customers)
// @route   POST /api/employees/sync
const syncEmployee = async (req, res) => {
  try {
    const { clerkId, email, firstName, lastName, phone } = req.body;
    
    // Developer Auto-Promotion Logic
    const systemOwner = process.env.SYSTEM_OWNER_EMAIL;
    const isDeveloper = systemOwner && email === systemOwner;

    // 1. Check if user exists as an EMPLOYEE
    let employee = await Employee.findOne({ clerkId });
    if (!employee) {
        employee = await Employee.findOne({ email });
        if (employee) {
            // Link existing employee by email
            employee.clerkId = clerkId;
            employee.active = true;
            if (isDeveloper) employee.role = 'Super Admin';
            await employee.save();
        } else if (isDeveloper) {
            // Create Developer as Super Admin if record doesn't exist
            employee = await Employee.create({
                clerkId,
                email,
                firstName: firstName || 'Super',
                lastName: lastName || 'Admin',
                phone: phone || 'N/A',
                role: 'Super Admin',
                active: true
            });
        }
    } else if (isDeveloper && employee.role !== 'Super Admin') {
        employee.role = 'Super Admin';
        await employee.save();
    }

    if (employee) {
        // It's an employee, update details
        employee.firstName = firstName;
        employee.lastName = lastName;
        if (phone) employee.phone = phone;
        await employee.save();

        // Sync Clerk Metadata
        try {
            const clerk = require('@clerk/clerk-sdk-node');
            await clerk.users.updateUserMetadata(clerkId, {
                publicMetadata: {
                    role: employee.role,
                    access: 'employee'
                }
            });
        } catch (e) { console.error("Clerk Metadata Sync Error:", e.message); }

        return res.status(200).json(employee);
    }

    // 2. If not an employee, check if user is a CUSTOMER
    let customer = await Customer.findOne({ clerkId });
    if (!customer) {
        customer = await Customer.findOne({ email });
        if (customer) {
             customer.clerkId = clerkId;
             await customer.save();
        }
    }

    if (customer) {
        // Update existing customer
        customer.firstName = firstName;
        customer.lastName = lastName;
        if (phone) customer.phone = phone;
        await customer.save();
    } else {
        // 3. Create NEW CUSTOMER
        customer = await Customer.create({
            clerkId,
            email,
            firstName,
            lastName,
            phone: phone || 'N/A',
            // Default status is Active
        });
    }

    // Sync Clerk Metadata for Customer
    try {
        const clerk = require('@clerk/clerk-sdk-node');
        await clerk.users.updateUserMetadata(clerkId, {
            publicMetadata: {
                role: 'Customer',
                access: 'customer'
            }
        });
    } catch (e) { console.error("Clerk Metadata Sync Error:", e.message); }

    res.status(200).json(customer);

  } catch (error) {
    console.error("Sync Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all employees
// @route   GET /api/employees
const getEmployees = async (req, res) => {
    try {
        const employees = await Employee.find();
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

// @desc    Create Employee Manually (Admin)
// @route   POST /api/employees
const createEmployee = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, role } = req.body;

        // Validation
        if (!firstName || !lastName || !email || !role) {
            return res.status(400).json({ message: 'Please fill in all required fields' });
        }

        // Check if exists in DB
        const existingEmployee = await Employee.findOne({ email });
        if (existingEmployee) {
            return res.status(400).json({ message: 'Employee with this email already exists' });
        }



        const employee = await Employee.create({
            firstName,
            lastName,
            email,
            phone: phone || 'N/A',
            role,
            role,
            active: true
            // clerkId will be linked on first login via /sync endpoint
        });

        res.status(201).json(employee);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update Employee (Status, Role, or Details)
// @route   PUT /api/employees/:id
const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const employee = await Employee.findByIdAndUpdate(id, updates, { new: true });
        
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        res.status(200).json(employee);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete Employee
// @route   DELETE /api/employees/:id
const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const employee = await Employee.findByIdAndDelete(id);

        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        res.status(200).json({ message: 'Employee deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Close Garage (Deactivate ALL employees)
// @route   POST /api/employees/close-garage
const closeGarage = async (req, res) => {
    try {
        // Set info for all employees to active: false
        await Employee.updateMany({}, { active: false });
        res.status(200).json({ message: 'Garage closed. All employees deactivated.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Open Garage (Activate ALL employees)
// @route   POST /api/employees/open-garage
const openGarage = async (req, res) => {
    try {
        // Set info for all employees to active: true
        await Employee.updateMany({}, { active: true });
        res.status(200).json({ message: 'Garage opened. All employees activated.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { syncEmployee, getEmployees, createEmployee, updateEmployee, deleteEmployee, closeGarage, openGarage };
