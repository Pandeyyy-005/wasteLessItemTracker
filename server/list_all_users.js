require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const fs = require('fs');

const listUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const users = await User.find({});
        fs.writeFileSync('users_dump.json', JSON.stringify(users, null, 2));
        console.log('Users written to users_dump.json');
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

listUsers();
