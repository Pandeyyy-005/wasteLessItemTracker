require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use((req, res, next) => {
    console.log(`[REQUEST] ${req.method} ${req.url}`);
    next();
});

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
// MongoDB Connection
// Event Listeners for Debugging
mongoose.connection.on('connected', () => {
    console.log('Mongoose connected to DB Cluster');
});

mongoose.connection.on('error', (err) => {
    console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('Mongoose disconnected');
});

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wasteless', {
            // Options for better stability
            serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging
            socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
        });

        console.log(`MongoDB Connected`);

        // Start Cron Jobs
        require('./cron/expiryCheck')();
    } catch (err) {
        console.error(`MongoDB connection error: ${err.message}`);
        // Retry logic could be added here if needed, but Mongoose auto-reconnects usually
    }
};

connectDB();

// Routes (Placeholders)
// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/items', require('./routes/items'));
app.use('/api/users', require('./routes/users'));
app.use('/api/categories', require('./routes/categories'));
console.log('Categories route mounted');
app.use('/api/logs', require('./routes/logs'));

app.get('/api/test', (req, res) => {
    res.send('API test');
});

app.get('/', (req, res) => {
    res.send('Wasteless API is running');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
