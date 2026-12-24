const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const UsageWasteLog = require('../models/UsageWasteLog');
const Item = require('../models/Item');

// Get all logs for current user
router.get('/', auth, async (req, res) => {
    try {
        const logs = await UsageWasteLog.find({ user: req.user.id })
            .populate('item', 'name')
            .sort({ timestamp: -1 });
        res.json(logs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// Get Stats for current user
router.get('/stats', auth, async (req, res) => {
    try {
        const usedCount = await UsageWasteLog.countDocuments({ user: req.user.id, action: 'used' });
        const wastedCount = await UsageWasteLog.countDocuments({ user: req.user.id, action: 'wasted' });
        res.json({ used: usedCount, wasted: wastedCount });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// Create a log entry for current user
router.post('/', auth, async (req, res) => {
    try {
        const { itemId, action, quantity, notes } = req.body;

        // Verify item exists and belongs to current user
        const item = await Item.findById(itemId);
        if (!item) {
            return res.status(404).json({ msg: 'Item not found' });
        }
        if (item.userId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized to log this item' });
        }

        const log = new UsageWasteLog({
            item: itemId,
            user: req.user.id,
            action,
            quantity,
            notes
        });

        await log.save();

        // Optionally update item status/quantity here if needed
        // For now, just logging

        res.json(log);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server Error' });
    }
});

module.exports = router;
