require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;

console.log('---------------------------------------------------');
console.log('Testing MongoDB Connection...');
console.log('Reading URI from .env:', uri ? 'Found' : 'MISSING (Please check .env file)');

if (!uri) {
    console.error('ERROR: No MONGODB_URI found in server/.env');
    process.exit(1);
}

mongoose.connect(uri)
    .then(() => {
        console.log('SUCCESS: Connected to MongoDB Atlas!');
        console.log('Your database is ready to use.');
        console.log('---------------------------------------------------');
        process.exit(0);
    })
    .catch((err) => {
        console.error('CONNECTION FAILED:');
        console.error(err.message);
        console.log('---------------------------------------------------');
        console.log('Tip: Check if your IP address is whitelisted in MongoDB Atlas (Network Access tab).');
        console.log('Tip: Check if <password> was replaced with your real password.');
        process.exit(1);
    });
