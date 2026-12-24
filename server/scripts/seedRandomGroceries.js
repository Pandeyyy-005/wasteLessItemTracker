const mongoose = require('mongoose');
const Barcode = require('../models/Barcode');

const groceries = [
    'Milk', 'Bread', 'Eggs', 'Apples', 'Bananas', 'Cheese', 'Yogurt', 'Butter', 'Chicken', 'Beef',
    'Rice', 'Pasta', 'Tomatoes', 'Potatoes', 'Onions', 'Carrots', 'Lettuce', 'Spinach', 'Oranges', 'Grapes',
    'Strawberries', 'Blueberries', 'Cereal', 'Oatmeal', 'Peanut Butter', 'Jam', 'Honey', 'Coffee', 'Tea', 'Sugar'
];

const units = ['pcs', 'kg', 'L', 'g', 'ml', 'loaf', 'cup', 'pack'];

const categories = ['Dairy', 'Bakery', 'Fruits', 'Vegetables', 'Meat', 'Pantry', 'Beverages'];

const getRandomDate = () => {
    const start = new Date(2026, 2, 1); // March 1, 2026
    const end = new Date(2026, 11, 31); // Dec 31, 2026
    const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
    return date.toLocaleDateString('en-GB'); // DD/MM/YYYY
};

const seedRandomGroceries = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wasteapp');

        const barcodes = [];
        for (let i = 1; i <= 50; i++) {
            const numItems = Math.floor(Math.random() * 4) + 2; // 2-5 items
            const items = [];
            for (let j = 0; j < numItems; j++) {
                items.push({
                    name: groceries[Math.floor(Math.random() * groceries.length)],
                    quantity: Math.floor(Math.random() * 10) + 1,
                    unit: units[Math.floor(Math.random() * units.length)],
                    manufacturingDate: getRandomDate()
                });
            }
            barcodes.push({
                barcode: `GROC${i.toString().padStart(6, '0')}`,
                items: items,
                category: categories[Math.floor(Math.random() * categories.length)]
            });
        }

        await Barcode.insertMany(barcodes, { ordered: false });
        console.log('50 Random grocery barcodes with multiple items seeded successfully');
    } catch (err) {
        console.error('Error seeding barcodes:', err);
    } finally {
        mongoose.connection.close();
    }
};

seedRandomGroceries();