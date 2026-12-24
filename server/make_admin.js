require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const makeUserAdmin = async (email) => {
    try {
        // Connect to MongoDB
        const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wasteless', {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });

        console.log('Connected to MongoDB');

        // Find user
        let user = await User.findOne({ email });

        if (!user) {
            console.log(`User not found. Creating new admin user...`);
            
            // Create new admin user with temporary password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('Admin@123', salt);
            
            user = new User({
                displayName: 'Admin User',
                email: email,
                password: hashedPassword,
                isAdmin: true
            });
            
            await user.save();
            console.log(`✓ New admin user created with email: ${email}`);
            console.log(`⚠️  Temporary password: Admin@123 (please change on first login)`);
        } else {
            // Update existing user to admin
            user.isAdmin = true;
            await user.save();
            console.log(`✓ User ${email} has been set as ADMIN`);
        }

        console.log(`Admin Status: ${user.isAdmin}`);
        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
};

// Run the function
makeUserAdmin('namasteduniya005@gmail.com');
