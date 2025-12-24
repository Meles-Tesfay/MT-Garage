const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Employee = require('./models/Employee');

dotenv.config();

const setupAdmin = async () => {
    const email = process.argv[2];

    if (!email) {
        console.error('Please provide an email address: node setup-admin.js your-email@example.com');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB.');

        const existingAdmin = await Employee.findOne({ email });

        if (existingAdmin) {
            existingAdmin.role = 'Admin';
            existingAdmin.active = true;
            await existingAdmin.save();
            console.log(`Success: User with email ${email} is now an Admin.`);
        } else {
            await Employee.create({
                email,
                firstName: 'Super',
                lastName: 'Admin',
                phone: 'N/A',
                role: 'Admin',
                active: true
            });
            console.log(`Success: Created new Admin record for ${email}.`);
        }

        console.log('You can now log in to the application, and you will be granted Admin access automatically.');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
};

setupAdmin();
