const express = require('express');
const router = express.Router();
const Category = require('../models/Category');

// Get all categories (System + User defined)
router.get('/', async (req, res) => {
    console.log('GET /api/categories called');
    try {
        const categories = await Category.find();
        console.log('Categories found:', categories.length);
        res.json(categories);
    } catch (err) {
        console.error('Error in categories:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// Create a new category
router.post('/', async (req, res) => {
    try {
        const { name, description, userDefined, createdBy } = req.body;

        let category = await Category.findOne({ name });
        if (category) {
            return res.status(400).json({ msg: 'Category already exists' });
        }

        category = new Category({
            name,
            description,
            userDefined: userDefined || true,
            createdBy // Expecting userId from frontend
        });

        await category.save();
        res.json(category);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server Error' });
    }
});

module.exports = router;
