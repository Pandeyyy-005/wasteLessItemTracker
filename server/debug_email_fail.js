require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Item = require('./models/Item');

const debugDb = async () => {
    console.log('--- Debugging DB Data ---');
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        // 1. Check Users
        const users = await User.find();
        console.log(`\nFound ${users.length} Users:`);
        users.forEach(u => {
            console.log(`- ID: ${u._id}`);
            console.log(`  Email: ${u.email} ${u.email ? '✅' : '❌ (Missing Email)'}`);
            console.log(`  Name: ${u.name}`);
        });

        // 2. Check Item Schema (by inspecting a recent item)
        const item = await Item.findOne().sort({ _id: -1 });
        if (item) {
            console.log('\nMost Recent Item:');
            console.log(item);
            console.log(`Has purchaseDate? ${item.purchaseDate ? '✅' : '❌'}`);
            console.log(`Has expiryDate? ${item.expiryDate ? '✅' : '❌'}`);
        } else {
            console.log('\nNo items found.');
        }

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
};

debugDb();
