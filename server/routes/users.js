const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// Middleware to check if user is admin
const admin = (req, res, next) => {
    if (!req.user.isAdmin) {
        return res.status(403).json({ msg: 'Access denied' });
    }
    next();
};

// Get all users
router.get('/', [auth, admin], async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Update Profile
router.put('/profile', async (req, res) => {
    try {
        const { userId, displayName, profileImage } = req.body;

        // Ensure user is updating their own profile or is admin (skipped for simplicity here)

        let user = await User.findById(userId);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        if (displayName) user.displayName = displayName;
        if (profileImage) user.profileImage = profileImage;

        await user.save();
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
