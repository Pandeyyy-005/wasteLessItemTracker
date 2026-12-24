require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const verifyPasswords = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('--- Verifying Passwords Directly ---');

        const testCreds = [
            { email: 'namasteduniya001@gmail.com', pass: 'Test@1234' },
            { email: 'namasteduniya005@gmail.com', pass: 'Admin@123' },
            { email: 'namasteduniya002@gmail.com', pass: 'Admin@123' },
            { email: 'namasteduniya002@gmail.com', pass: 'Test@1234' }
        ];

        for (const cred of testCreds) {
            const user = await User.findOne({ email: cred.email });
            if (user) {
                const isMatch = await bcrypt.compare(cred.pass, user.password);
                console.log(`Checking ${cred.email} with '${cred.pass}': ${isMatch ? '✅ MATCH' : '❌ NO MATCH'}`);
            } else {
                console.log(`Checking ${cred.email}: ❌ User not found`);
            }
        }

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

verifyPasswords();
