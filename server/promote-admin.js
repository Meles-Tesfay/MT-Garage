require('dotenv').config();
const mongoose = require('mongoose');
const Employee = require('./models/Employee');
const Customer = require('./models/Customer');
const bcrypt = require('bcryptjs');

const ADMIN_EMAIL = process.env.SYSTEM_OWNER_EMAIL || 'support@editegna.com';

async function promoteToAdmin() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Check if admin employee exists
        let admin = await Employee.findOne({ email: ADMIN_EMAIL });

        if (admin) {
            admin.role = 'Super Admin';
            admin.active = true;
            if (!admin.password) {
                const salt = await bcrypt.genSalt(10);
                admin.password = await bcrypt.hash('admin123', salt);
            }
            await admin.save();
            console.log(`✅ Updated existing employee to Super Admin: ${admin.email}`);
        } else {
            // Check if there's a customer with this email
            const customer = await Customer.findOne({ email: ADMIN_EMAIL });
            
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            admin = await Employee.create({
                email: ADMIN_EMAIL,
                firstName: 'Super',
                lastName: 'Admin',
                phone: 'N/A',
                role: 'Super Admin',
                active: true,
                password: hashedPassword
            });
            console.log(`✅ Created new Super Admin: ${admin.email}`);
        }

        console.log('');
        console.log('===========================================');
        console.log('  ADMIN LOGIN CREDENTIALS');
        console.log('===========================================');
        console.log(`  Email:    ${ADMIN_EMAIL}`);
        console.log('  Password: admin123');
        console.log('  Role:     Super Admin');
        console.log('===========================================');
        console.log('');
        console.log('⚠️  Change this password after first login!');

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

promoteToAdmin();
