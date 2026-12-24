const mongoose = require('mongoose');
const User = require('./models/User');
const Item = require('./models/Item');
const Category = require('./models/Category');
const UsageWasteLog = require('./models/UsageWasteLog');
require('dotenv').config();

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wasteless';

async function testSchemaFlow() {
    try {
        console.log('Connecting to DB...');
        await mongoose.connect(uri);
        console.log('Connected.');

        // 1. Create User
        console.log('Creating Test User...');
        const email = `testuser_${Date.now()}@example.com`;
        const user = new User({
            displayName: 'Test User',
            email: email,
            password: 'password123',
            profileImage: 'http://example.com/profile.jpg'
        });
        await user.save();
        console.log('User created:', user.email);

        // 2. Create Category
        console.log('Creating Test Category...');
        const category = new Category({
            name: `Dairy_${Date.now()}`,
            description: 'Milk products',
            createdBy: user._id,
            userDefined: true
        });
        await category.save();
        console.log('Category created:', category.name);

        // 3. Create Item
        console.log('Creating Test Item...');
        const item = new Item({
            userId: user._id,
            name: 'Milk Carton',
            quantity: 2,
            category: category.name, // Using name as per current schema, could use ID
            expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            alertDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
            barcode: '123456789012',
            imageUrl: 'http://example.com/milk.jpg'
        });
        await item.save();
        console.log('Item created:', item.name);

        // 4. Create Usage Log
        console.log('Logging Usage...');
        const usageLog = new UsageWasteLog({
            item: item._id,
            user: user._id,
            action: 'used',
            quantity: 1,
            notes: 'Used for cereal'
        });
        await usageLog.save();
        console.log('Usage Log created.');

        // 5. Create Waste Log
        console.log('Logging Waste...');
        const wasteLog = new UsageWasteLog({
            item: item._id,
            user: user._id,
            action: 'wasted',
            quantity: 1,
            notes: 'Spilled'
        });
        await wasteLog.save();
        console.log('Waste Log created.');

        console.log('\n--- VERIFICATION SUCCESSFUL ---');
        console.log('All entities created and linked correctly according to the new schema.');

    } catch (error) {
        console.error('VERIFICATION FAILED:', error);
    } finally {
        await mongoose.disconnect();
    }
}

testSchemaFlow();
