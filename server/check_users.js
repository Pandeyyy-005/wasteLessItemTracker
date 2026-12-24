require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const checkUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const users = await User.find({}, { email: 1, displayName: 1, isAdmin: 1 });
        console.log('\n📊 All Users:');
        users.forEach(user => {
            console.log(`- ${user.email} | Name: ${user.displayName} | Admin: ${user.isAdmin}`);
        });

        // Check specific user
        const targetEmail = 'namasteduniya001@gmail.com';
        const user = await User.findOne({ email: targetEmail });
        console.log(`\n🔍 Looking for user: ${targetEmail}`);
        if (user) {
            console.log(`✅ User exists: ${user.displayName}`);
        } else {
            console.log(`❌ User NOT found: ${targetEmail}`);
            console.log('Please register this email first or use one of the emails above to login.');
        }

    } catch (err) {
        console.error('❌ Error:', err.message);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

checkUsers();
