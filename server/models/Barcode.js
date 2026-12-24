const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    unit: { type: String, default: 'pcs' },
    manufacturingDate: { type: String, required: true }
});

const BarcodeSchema = new mongoose.Schema({
    barcode: { type: String, required: true, unique: true },
    items: [ItemSchema],
    category: { type: String, default: 'Uncategorized' }
});

module.exports = mongoose.model('Barcode', BarcodeSchema);