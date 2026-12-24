require('dotenv').config();
const mongoose = require('mongoose');
const Item = require('./models/Item');
const User = require('./models/User');

const checkData = async () => {
    console.log('--- Checking Database Content ---');
    console.log(`Connecting to: ${process.env.MONGODB_URI.split('@')[1] ? '...' + process.env.MONGODB_URI.split('@')[1] : 'Invalid URI'}`);

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Check Users
        const userCount = await User.countDocuments();
        console.log(`\n📊 Users in DB: ${userCount}`);

        // Check Items
        const itemCount = await Item.countDocuments();
        console.log(`📊 Items in DB: ${itemCount}`);

        if (itemCount > 0) {
            console.log('\n--- Recent 5 Items ---');
            const items = await Item.find().sort({ _id: -1 }).limit(5);
            items.forEach(item => {
                console.log(`- ${item.name} (Qty: ${item.quantity}) [Status: ${item.status}]`);
                console.log(`  Expiry: ${item.expiryDate ? new Date(item.expiryDate).toDateString() : 'N/A'}`);
            });
        } else {
            console.log('\n⚠️ No items found. Try adding an item to the inventory first.');
        }

    } catch (err) {
        console.error('❌ Error:', err.message);
    } finally {
        await mongoose.disconnect();
        console.log('\n--- Done ---');
        process.exit();
    }
};

checkData();
