require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const updateAdmin = async () => {
    try {
        // Connect to MongoDB
        const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wasteless', {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });

        console.log('Connected to MongoDB');

        // Remove admin from namasteduniya005@gmail.com
        const oldAdmin = await User.findOne({ email: 'namasteduniya005@gmail.com' });
        if (oldAdmin) {
            oldAdmin.isAdmin = false;
            await oldAdmin.save();
            console.log('✓ Removed admin status from namasteduniya005@gmail.com');
        } else {
            console.log('⚠️  User namasteduniya005@gmail.com not found');
        }

        // Make namasteduniya002@gmail.com admin
        let newAdmin = await User.findOne({ email: 'namasteduniya002@gmail.com' });

        if (!newAdmin) {
            console.log('Creating new admin user...');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('Admin@123', salt);
            
            newAdmin = new User({
                displayName: 'Admin User',
                email: 'namasteduniya002@gmail.com',
                password: hashedPassword,
                isAdmin: true
            });
            
            await newAdmin.save();
            console.log('✓ New admin user created: namasteduniya002@gmail.com');
            console.log('⚠️  Temporary password: Admin@123 (please change on first login)');
        } else {
            newAdmin.isAdmin = true;
            await newAdmin.save();
            console.log('✓ Set namasteduniya002@gmail.com as ADMIN');
        }

        console.log('\n📋 Admin Status Updated:');
        console.log(`   namasteduniya005@gmail.com: isAdmin = ${oldAdmin?.isAdmin || 'n/a'}`);
        console.log(`   namasteduniya002@gmail.com: isAdmin = ${newAdmin.isAdmin}`);

        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
};

updateAdmin();
