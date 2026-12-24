const mongoose = require('mongoose');
const Barcode = require('../models/Barcode');

const seedMilkBarcodes = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wasteapp');

        const barcodes = [];
        for (let i = 1; i <= 10; i++) {
            barcodes.push({
                barcode: `MILK${i.toString().padStart(6, '0')}`,
                items: [
                    { name: 'Milk', quantity: 1, unit: 'L', manufacturingDate: '11/03/2026' },
                    { name: 'Milk', quantity: 2, unit: 'L', manufacturingDate: '12/03/2026' },
                    { name: 'Cheese', quantity: 1, unit: 'kg', manufacturingDate: '10/03/2026' }
                ],
                category: 'Dairy'
            });
        }

        await Barcode.insertMany(barcodes, { ordered: false });
        console.log('10 Milk barcodes with multiple items seeded successfully');
    } catch (err) {
        console.error('Error seeding barcodes:', err);
    } finally {
        mongoose.connection.close();
    }
};

seedMilkBarcodes();