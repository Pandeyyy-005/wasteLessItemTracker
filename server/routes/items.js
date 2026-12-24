const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const Item = require('../models/Item');
const Category = require('../models/Category');
const User = require('../models/User');

// Get all items for user
router.get('/', auth, async (req, res) => {
    try {
        const items = await Item.find({ userId: req.user.id }).sort({ expiryDate: 1 });
        res.json(items);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Demo email sender (useful for testing that "used/wasted" links work)
// - Sends demo emails to a given address (default: namasteduniya005@gmail.com)
// - Mode: 'single' (legacy) | 'all' (default)
router.post('/demo-email', async (req, res) => {
    try {
        const {
            email = 'namasteduniya001@gmail.com',
            itemName = 'Demo Item',
            quantity = 1,
            unit = 'pcs',
            category = 'Uncategorized',
            expiryDate,
            mode = 'all'
        } = req.body || {};

        let user = await User.findOne({ email });
        if (!user) {
            const password = 'Demo123!';
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            user = new User({ displayName: 'Demo User', email, password: hashedPassword });
            await user.save();
        }

        const emailService = require('../utils/emailService');
        const baseUrl = process.env.APP_URL || 'http://localhost:5000/api/items/action';

        const sendLegacyEmail = async () => {
            const demoExpiry = expiryDate ? new Date(expiryDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            const demoItem = new Item({ userId: user._id, name: itemName, quantity, unit, expiryDate: demoExpiry });
            await demoItem.save();
            const usedLink = `${baseUrl}/${demoItem._id}?type=used&uid=${user._id}`;
            const wastedLink = `${baseUrl}/${demoItem._id}?type=wasted&uid=${user._id}`;
            const subject = `Did you use ${itemName}?`;
            const html = `
                <h3>Demo: Item Consumption Confirmation</h3>
                <p><strong>${itemName}</strong> was added to your demo inventory.</p>
                <p>Did you use it?</p>
                <div style="display:flex; gap: 10px; margin-top: 16px;">
                    <a href="${usedLink}" style="padding: 10px 16px; background-color: #4caf50; color: white; text-decoration: none; border-radius: 4px;">Yes, I used it</a>
                    <a href="${wastedLink}" style="padding: 10px 16px; background-color: #f44336; color: white; text-decoration: none; border-radius: 4px;">No, it was wasted</a>
                </div>
            `;
            await emailService(email, subject, html);
            return { itemId: demoItem._id, status: 'legacy' };
        };

        if (mode === 'single') {
            const result = await sendLegacyEmail();
            return res.json({ message: 'Legacy demo email sent', email, ...result });
        }

        // mode === 'all'
        const expiringDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        const expiredDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const itemAdded = new Item({ userId: user._id, name: itemName, quantity, unit, category, expiryDate: expiringDate });
        await itemAdded.save();

        const itemExpired = new Item({ userId: user._id, name: `${itemName} (Expired)`, quantity, unit, category, expiryDate: expiredDate });
        await itemExpired.save();

        const usedLink = `${baseUrl}/${itemExpired._id}?type=used&uid=${user._id}`;
        const wastedLink = `${baseUrl}/${itemExpired._id}?type=wasted&uid=${user._id}`;

        await emailService(email, 'Item Added to Wasteless Inventory', `
            <h3>New Item Added</h3>
            <p><strong>Item:</strong> ${itemName}</p>
            <p><strong>Quantity:</strong> ${quantity} ${unit}</p>
            <p><strong>Category:</strong> ${category}</p>
            <p><strong>Expiry Date:</strong> ${expiringDate.toDateString()}</p>
            <p>We will notify you 7 days before it expires!</p>
        `);

        await emailService(email, `⚠️ Alert: ${itemName} expires in 7 days!`, `
            <h3>Item Expiring Soon!</h3>
            <p>Your item <strong>${itemName}</strong> will expire on <strong>${expiringDate.toDateString()}</strong>.</p>
            <p><strong>Quantity:</strong> ${quantity} ${unit}</p>
            <p>Plan to use it soon or it will be wasted!</p>
        `);

        await emailService(email, `❌ Item Expired: Did you use ${itemName}?`, `
            <h3>Item Expired</h3>
            <p><strong>${itemName}</strong> expired on <strong>${expiredDate.toDateString()}</strong>.</p>
            <p><strong>Quantity:</strong> ${quantity} ${unit}</p>
            <p>What happened to this item?</p>
            <div style="display:flex; gap:10px; margin-top:16px;">
                <a href="${usedLink}" style="padding:10px 16px; background-color:#4caf50; color:white; text-decoration:none; border-radius:4px;">Yes, I used it</a>
                <a href="${wastedLink}" style="padding:10px 16px; background-color:#f44336; color:white; text-decoration:none; border-radius:4px;">No, it was wasted</a>
            </div>
        `);

        await emailService(email, `✓ Confirmed: ${itemName} marked as USED/WASTED`, `
            <h3>Demo Email Sequence Complete</h3>
            <p>This email confirms that all demo notifications were dispatched successfully.</p>
        `);

        return res.json({
            message: 'All demo emails sent',
            email,
            userId: user._id,
            itemAddedId: itemAdded._id,
            itemExpiredId: itemExpired._id,
            links: { usedLink, wastedLink }
        });
    } catch (err) {
        console.error('Demo-email-all route error:', err);
        res.status(500).json({ message: 'Server Error', error: err.message || err.toString() });
    }
});

// Combined demo email sender (4 messages total: add + upcoming + expiry-action + action confirmation)
router.post('/demo-email-all', async (req, res) => {
    try {
        const {
            email = 'namasteduniya001@gmail.com',
            itemName = 'Demo Item',
            quantity = 1,
            unit = 'pcs',
            category = 'Uncategorized'
        } = req.body || {};

        let user = await User.findOne({ email });
        if (!user) {
            const password = 'Demo123!';
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            user = new User({ displayName: 'Demo User', email, password: hashedPassword });
            await user.save();
        }

        const expiringDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        const expiredDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const itemAdded = new Item({
            userId: user._id,
            name: itemName,
            quantity,
            unit,
            category,
            expiryDate: expiringDate
        });
        await itemAdded.save();

        const itemExpired = new Item({
            userId: user._id,
            name: `${itemName} (Expired)`,
            quantity,
            unit,
            category,
            expiryDate: expiredDate
        });
        await itemExpired.save();

        const baseUrl = process.env.APP_URL || 'http://localhost:5000/api/items/action';
        const usedLink = `${baseUrl}/${itemExpired._id}?type=used&uid=${user._id}`;
        const wastedLink = `${baseUrl}/${itemExpired._id}?type=wasted&uid=${user._id}`;

        const emailService = require('../utils/emailService');

        await emailService(email, 'Item Added to Wasteless Inventory', `
            <h3>New Item Added</h3>
            <p><strong>Item:</strong> ${itemName}</p>
            <p><strong>Quantity:</strong> ${quantity} ${unit}</p>
            <p><strong>Category:</strong> ${category}</p>
            <p><strong>Expiry Date:</strong> ${new Date(expiringDate).toDateString()}</p>
            <p>We will notify you 7 days before it expires!</p>
        `);

        await emailService(email, `⚠️ Alert: ${itemName} expires in 7 days!`, `
            <h3>Item Expiring Soon!</h3>
            <p>Your item <strong>${itemName}</strong> will expire on <strong>${expiringDate.toDateString()}</strong>.</p>
            <p><strong>Quantity:</strong> ${quantity} ${unit}</p>
            <p>Plan to use it soon or it will be wasted!</p>
        `);

        await emailService(email, `❌ Item Expired: Did you use ${itemName}?`, `
            <h3>Item Expired</h3>
            <p><strong>${itemName}</strong> expired on <strong>${expiredDate.toDateString()}</strong>.</p>
            <p><strong>Quantity:</strong> ${quantity} ${unit}</p>
            <p>What happened to this item?</p>
            <div style="display:flex; gap:10px; margin-top:16px;">
                <a href="${usedLink}" style="padding:10px 16px; background-color:#4caf50; color:white; text-decoration:none; border-radius:4px;">Yes, I used it</a>
                <a href="${wastedLink}" style="padding:10px 16px; background-color:#f44336; color:white; text-decoration:none; border-radius:4px;">No, it was wasted</a>
            </div>
        `);

        await emailService(email, `✓ Confirmed: ${itemName} marked as USED/WASTED`, `
            <h3>Demo Email Sequence Complete</h3>
            <p>This email confirms that all three demo notifications were dispatched successfully.</p>
        `);

        return res.json({
            message: 'Demo batch emails sent',
            email,
            userId: user._id,
            itemAddedId: itemAdded._id,
            itemExpiredId: itemExpired._id,
            linkSample: { usedLink, wastedLink }
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Add new item
router.post('/', auth, async (req, res) => {
    const { name, quantity, category, expiryDate, purchaseDate, unit, barcode } = req.body;
    try {
        // Auto-create category if it doesn't exist and is not 'Uncategorized'
        if (category && category !== 'Uncategorized') {
            let categoryDoc = await Category.findOne({ name: category });
            if (!categoryDoc) {
                categoryDoc = new Category({
                    name: category,
                    description: `Auto-created from item: ${name}`,
                    userDefined: true,
                    createdBy: req.user.id
                });
                await categoryDoc.save();
                console.log(`[Category Auto-Create] Created new category: ${category}`);
            }
        }

        const newItem = new Item({
            name,
            quantity,
            unit: unit || 'pcs',
            category,
            expiryDate,
            purchaseDate,
            barcode,
            userId: req.user.id
        });
        const item = await newItem.save();

        // Send Email Notification
        const User = require('../models/User');
        const user = await User.findById(req.user.id);

        console.log(`[Item Add] Item saved. Checking email for user: ${user ? user.email : 'Not Found'}`);

        if (user && user.email) {
            const emailService = require('../utils/emailService');
            const subject = 'Item Added to Wasteless Inventory';
            const html = `
                <h3>New Item Added</h3>
                <p><strong>Item:</strong> ${name}</p>
                <p><strong>Quantity:</strong> ${quantity}</p>
                <p><strong>Category:</strong> ${category || 'Uncategorized'}</p>
                <p><strong>Expiry Date:</strong> ${new Date(expiryDate).toDateString()}</p>
                <p>We will notify you 7 days before it expires!</p>
            `;

            console.log(`[Item Add] Sending email to ${user.email}...`);
            await emailService(user.email, subject, html);
            console.log(`[Item Add] Email process completed.`);
        }

        res.json(item);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get item by barcode
router.get('/barcode/:code', async (req, res) => {
    try {
        const code = decodeURIComponent(req.params.code).trim();
        console.log('[Barcode Lookup] code =', code);

        // Log the active DB details (helpful to detect wrong DB connection)
        const mongoose = require('mongoose');
        if (mongoose.connection && mongoose.connection.db) {
            console.log('[Barcode Lookup] using DB =', mongoose.connection.db.databaseName);
            console.log('[Barcode Lookup] host =', mongoose.connection.host, 'port =', mongoose.connection.port);
            if (mongoose.connection.client && mongoose.connection.client.s && mongoose.connection.client.s.url) {
                console.log('[Barcode Lookup] mongoose url =', mongoose.connection.client.s.url);
            }
        }

        const Barcode = require('../models/Barcode');
        const count = await Barcode.countDocuments({ barcode: code });
        console.log('[Barcode Lookup] count for code', code, '=', count);

        let barcodeData = await Barcode.findOne({ barcode: code });

        // Try a fallback lookup if the exact string lookup fails (handles cases like leading/trailing spaces)
        if (!barcodeData) {
            const normalized = code.replace(/\s+/g, '');
            if (normalized !== code) {
                console.log('[Barcode Lookup] trying normalized code =', normalized);
                barcodeData = await Barcode.findOne({ barcode: normalized });
            }
        }

        if (!barcodeData) {
            const sample = await Barcode.find({}).limit(3);
            console.log('[Barcode Lookup] sample docs:', sample);
            return res.status(404).json({ msg: 'Barcode not found' });
        }
        res.json(barcodeData);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Update item status (e.g. used, expired)
router.put('/:id', auth, async (req, res) => {
    const { status } = req.body;
    try {
        let item = await Item.findById(req.params.id);
        if (!item) return res.status(404).json({ msg: 'Item not found' });
        if (item.userId.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });

        const oldStatus = item.status;
        item.status = status || item.status;
        await item.save();

        // Log the action
        if (status === 'used' || status === 'expired') {
            const UsageWasteLog = require('../models/UsageWasteLog');
            const action = status === 'expired' ? 'wasted' : 'used';
            await UsageWasteLog.create({
                item: item._id,
                user: req.user.id,
                action: action,
                quantity: item.quantity,
                notes: 'Marked via API'
            });
        }

        // Send email notification about the action
        const User = require('../models/User');
        const user = await User.findById(req.user.id);
        
        if (user && user.email && (status === 'used' || status === 'expired' || status === 'wasted')) {
            const emailService = require('../utils/emailService');
            const actionType = status === 'expired' || status === 'wasted' ? 'wasted' : 'used';
            const subject = `Item ${actionType.toUpperCase()}: ${item.name}`;
            const html = `
                <h3>Item ${actionType.toUpperCase()}</h3>
                <p><strong>Item:</strong> ${item.name}</p>
                <p><strong>Quantity:</strong> ${item.quantity} ${item.unit}</p>
                <p><strong>Status:</strong> Marked as <strong>${actionType}</strong></p>
                <p><strong>Date:</strong> ${new Date().toDateString()}</p>
                <p>Thank you for keeping your inventory updated!</p>
            `;
            await emailService(user.email, subject, html);
        }

        res.json(item);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Delete item
router.delete('/:id', auth, async (req, res) => {
    try {
        let item = await Item.findById(req.params.id);
        if (!item) return res.status(404).json({ msg: 'Item not found' });
        if (item.userId.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });

        await Item.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Item removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Action endpoint for Email Links
router.get('/action/:id', async (req, res) => {
    try {
        const { type, uid } = req.query; // type: 'used' or 'wasted'
        const itemId = req.params.id;

        const item = await Item.findById(itemId);
        if (!item) return res.status(404).send('Item not found');

        const itemOwnerId = item.userId ? item.userId.toString() : null;
        const requestUid = uid ? uid.toString() : null;

        // If uid doesn't match the item's user, log a warning but continue (so UI updates still happen)
        if (itemOwnerId && requestUid && itemOwnerId !== requestUid) {
            console.warn(`Email action UID mismatch (itemOwner=${itemOwnerId} vs uid=${requestUid}). Proceeding with item owner.`);
        }

        const actionType = type === 'used' ? 'used' : 'wasted';
        const statusUpdate = actionType === 'used' ? 'used' : 'expired';

        // Update item status
        item.status = statusUpdate;
        await item.save();

        // Log the action
        const UsageWasteLog = require('../models/UsageWasteLog');
        await UsageWasteLog.create({
            item: itemId,
            user: itemOwnerId || requestUid,
            action: actionType,
            quantity: item.quantity,
            notes: 'Logged via Email Action'
        });

        // Send email confirmation (if we can resolve a user)
        const User = require('../models/User');
        const user = await User.findById(itemOwnerId || requestUid);
        if (user && user.email) {
            const emailService = require('../utils/emailService');
            const subject = `✓ Confirmed: ${item.name} marked as ${actionType.toUpperCase()}`;
            const html = `
                <h3>Action Recorded!</h3>
                <p>Your item <strong>${item.name}</strong> has been marked as <strong>${actionType.toUpperCase()}</strong>.</p>
                <p><strong>Quantity:</strong> ${item.quantity} ${item.unit}</p>
                <p><strong>Date:</strong> ${new Date().toDateString()}</p>
                <p>Thank you for keeping your inventory updated!</p>
            `;
            await emailService(user.email, subject, html);
            console.log(`Sent confirmation email for ${item.name} (${actionType}) to ${user.email}`);
        }

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const redirectUrl = `${frontendUrl}/usage-log`;

        res.send(`
            <h1>Action Recorded</h1>
            <p>Item <strong>${item.name}</strong> has been marked as <strong>${actionType}</strong>.</p>
            <p>You will be redirected to your usage log shortly (or click below).</p>
            <p><a href="${redirectUrl}">Go to Usage Log</a></p>
            <script>
                setTimeout(() => {
                    window.location.href = '${redirectUrl}';
                }, 2500);
            </script>
        `);

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

