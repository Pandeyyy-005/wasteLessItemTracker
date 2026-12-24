const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

// Register
router.post('/register', async (req, res) => {
    console.log('Register route hit', req.body);
    console.log('Mongoose ReadyState:', mongoose.connection.readyState);
    const { displayName, email, password } = req.body;
    // Server-side password strength validation
    if (!password || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
        return res.status(400).json({ msg: 'Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.' });
    }
    try {
        console.log('Checking existing user');
        let user = await User.findOne({ email });
        if (user) {
            console.log('User exists');
            return res.status(400).json({ msg: 'User already exists' });
        }

        console.log('Creating new user instance');
        user = new User({ displayName, email, password }); // In real app, hash password here

        console.log('Hashing password');
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        console.log('Saving user');
        await user.save();
        console.log('User saved');

        const payload = { user: { id: user.id, isAdmin: user.isAdmin } };
        jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: 360000 }, (err, token) => {
            if (err) throw err;
            console.log('Token generated');
            res.json({ token, user: { id: user.id, displayName, email, isAdmin: user.isAdmin } });
        });
    } catch (err) {
        console.error('Register Error:', err);
        res.status(500).send('Server error');
    }
});

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

        const payload = { user: { id: user.id, isAdmin: user.isAdmin } };
        jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: 360000 }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, displayName: user.displayName, email, isAdmin: user.isAdmin } });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
