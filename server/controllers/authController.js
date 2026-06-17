const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Customer = require('../models/Customer');
const Employee = require('../models/Employee');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'garage_jwt_super_secret_key_2024_do_not_share', {
        expiresIn: '30d'
    });
};

const register = async (req, res) => {
    try {
        const { email, password, firstName, lastName, phone } = req.body;

        if (!email || !password || !firstName || !lastName) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        // Check if user already exists
        const customerExists = await Customer.findOne({ email });
        const employeeExists = await Employee.findOne({ email });

        if (customerExists || employeeExists) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const customer = await Customer.create({
            email,
            password: hashedPassword,
            firstName,
            lastName,
            phone: phone || 'N/A'
        });

        res.status(201).json({
            _id: customer._id,
            firstName: customer.firstName,
            lastName: customer.lastName,
            email: customer.email,
            role: 'Customer',
            token: generateToken(customer._id, 'Customer')
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check Employee first
        let user = await Employee.findOne({ email });
        let isEmployee = true;

        if (!user) {
            user = await Customer.findOne({ email });
            isEmployee = false;
        }

        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Handle legacy Clerk users who don't have a password yet
        if (!user.password) {
            return res.status(400).json({ message: 'Please reset your password or contact support. Legacy auth detected.' });
        }

        if (await bcrypt.compare(password, user.password)) {
            res.json({
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: isEmployee ? user.role : 'Customer',
                token: generateToken(user._id, isEmployee ? user.role : 'Customer')
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { register, login };
