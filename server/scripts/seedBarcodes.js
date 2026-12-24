require('dotenv').config();
const mongoose = require('mongoose');
const Barcode = require('../models/Barcode');

const seedBarcodes = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wasteless');

        const barcodes = [
            {
                barcode: '123456789012',

                items: [{ name: 'Milk', quantity: 1, unit: 'L', manufacturingDate: '11-03-2026' }],
                category: 'Dairy'
            },
            {
                barcode: '123456789013',
                items: [{ name: 'Milk', quantity: 1, unit: 'L', manufacturingDate: '12-03-2026' }],
                category: 'Dairy'
            },
            {
                barcode: '123456789014',
                items: [{ name: 'Milk', quantity: 1, unit: 'L', manufacturingDate: '13-03-2026' }],
                category: 'Dairy'
            },
            {
                barcode: '987654321098',
                items: [
                    { name: 'Bread', quantity: 1, unit: 'loaf', manufacturingDate: '10-03-2026' }
                ],
                category: 'Bakery'
            },
            {
                barcode: '987654321099',
                items: [{ name: 'Bread', quantity: 1, unit: 'loaf', manufacturingDate: '11-03-2026' }],
                category: 'Bakery'
            },
            {
                barcode: '111222333444',
                items: [{ name: 'Eggs', quantity: 12, unit: 'pcs', manufacturingDate: '09-03-2026' }],
                category: 'Dairy'
            },
            {
                barcode: '111222333445',
                items: [{ name: 'Eggs', quantity: 12, unit: 'pcs', manufacturingDate: '10-03-2026' }],
                category: 'Dairy'
            },
            {
                barcode: '555666777888',
                items: [{ name: 'Apples', quantity: 5, unit: 'pcs', manufacturingDate: '08-03-2026' }],
                category: 'Fruits'
            },
            
            {
                barcode: '555666777889',
                items: [{ name: 'Apples', quantity: 5, unit: 'pcs', manufacturingDate: '09-03-2026' }],
                category: 'Fruits'
            },
            {
                barcode: '999888777666',
                items: [{ name: 'Yogurt', quantity: 1, unit: 'cup', manufacturingDate: '12-03-2026' }],
                category: 'Dairy'
            }
        ];

        await Barcode.insertMany(barcodes, { ordered: false });
        console.log('Barcodes seeded successfully');
    } catch (err) {
        console.error('Error seeding barcodes:', err);
    } finally {
        mongoose.connection.close();
    }
};

seedBarcodes();