const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    quantity: { type: Number, default: 1 },
    unit: { type: String, default: 'pcs' },
    category: { type: String, default: 'Uncategorized' },
    purchaseDate: { type: Date }, // Added purchaseDate
    expiryDate: { type: Date, required: true },
    alertDate: { type: Date },
    addedDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['active', 'used', 'expired'], default: 'active' },
    barcode: { type: String },
    imageUrl: { type: String },
});

module.exports = mongoose.model('Item', ItemSchema);
