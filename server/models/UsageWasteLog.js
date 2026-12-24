const mongoose = require('mongoose');

const UsageWasteLogSchema = new mongoose.Schema({
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, enum: ['used', 'wasted'], required: true },
    quantity: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now },
    notes: { type: String }
});

module.exports = mongoose.model('UsageWasteLog', UsageWasteLogSchema);
