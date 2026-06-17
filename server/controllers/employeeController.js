const Employee = require('../models/Employee');
const Customer = require('../models/Customer');
const bcrypt = require('bcryptjs');

// @desc    Sync user to DB (Legacy Clerk endpoint - now unused but kept for safety)
// @route   POST /api/employees/sync
const syncEmployee = async (req, res) => {
    res.status(200).json({ message: 'Sync not needed with JWT auth.' });
};

// @desc    Get all employees
// @route   GET /api/employees
const getEmployees = async (req, res) => {
    try {
        const employees = await Employee.find().select('-password');
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create Employee Manually (Admin)
// @route   POST /api/employees
const createEmployee = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, role, password } = req.body;

        if (!firstName || !lastName || !email || !role) {
            return res.status(400).json({ message: 'Please fill in all required fields' });
        }

        const existingEmployee = await Employee.findOne({ email });
        if (existingEmployee) {
            return res.status(400).json({ message: 'Employee with this email already exists' });
        }

        // Hash password if provided, otherwise they will need to reset it
        let hashedPassword;
        if (password) {
            const salt = await bcrypt.genSalt(10);
            hashedPassword = await bcrypt.hash(password, salt);
        }

        const employee = await Employee.create({
            firstName,
            lastName,
            email,
            phone: phone || 'N/A',
            role,
            active: true,
            password: hashedPassword
        });

        res.status(201).json({ ...employee.toObject(), password: undefined });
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

        // If updating password, hash it
        if (updates.password) {
            const salt = await bcrypt.genSalt(10);
            updates.password = await bcrypt.hash(updates.password, salt);
        }

        const employee = await Employee.findByIdAndUpdate(id, updates, { new: true }).select('-password');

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
        await Employee.updateMany({}, { active: true });
        res.status(200).json({ message: 'Garage opened. All employees activated.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { syncEmployee, getEmployees, createEmployee, updateEmployee, deleteEmployee, closeGarage, openGarage };
