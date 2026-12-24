const mongoose = require('mongoose');
require('dotenv').config();

const uri = process.env.MONGODB_URI;
console.log('Testing connection to:', uri ? uri.replace(/:([^:@]+)@/, ':****@') : 'undefined');

async function testConnection() {
    try {
        console.log('Attempting to connect...');
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        console.log('Successfully connected to MongoDB!');

        // Try a simple operation
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('Collections:', collections.map(c => c.name));

        await mongoose.disconnect();
        console.log('Disconnected');
    } catch (error) {
        console.error('Connection failed:', error);

        // Test local fallback if remote fails
        console.log('\nTesting local fallback...');
        try {
            await mongoose.connect('mongodb://127.0.0.1:27017/test_wasteless', { serverSelectionTimeoutMS: 2000 });
            console.log('Successfully connected to LOCAL MongoDB!');
            await mongoose.disconnect();
        } catch (localError) {
            console.error('Local connection also failed:', localError.message);
        }
    }
}

testConnection();
