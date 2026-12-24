/**
 * Barcode Database - Maps barcodes to items
 * Format: barcode -> array of items (name, category, unit, shelf life days)
 */
export const barcodeDatabase = {
    // Dairy Products
    "8901234567001": [
        { name: 'Milk', category: 'Dairy', unit: 'L', days: 7 }
    ],
    "8901234567008": [
        { name: 'Milk', category: 'Dairy', unit: 'L', days: 7 },
        { name: 'Yogurt', category: 'Dairy', unit: 'cup', days: 21 }
    ],
    "8901234567002": [
        { name: 'Butter', category: 'Dairy', unit: 'g', days: 90 }
    ],
    "8901234567003": [
        { name: 'Cheese', category: 'Dairy', unit: 'g', days: 180 },
        { name: 'Paneer', category: 'Dairy', unit: 'g', days: 7 }
    ],
    
    // Meat & Protein
    "8901234567004": [
        { name: 'Eggs', category: 'Meat & Protein', unit: 'pcs', days: 35 }
    ],
    "8901234567005": [
        { name: 'Chicken (Fresh)', category: 'Meat & Protein', unit: 'kg', days: 2 }
    ],
    "8901234567015": [
        { name: 'Chicken (Frozen)', category: 'Frozen Foods', unit: 'kg', days: 365 }
    ],
    "8901234567006": [
        { name: 'Fish', category: 'Meat & Protein', unit: 'kg', days: 2 }
    ],
    
    // Grains & Cereals
    "8901234567007": [
        { name: 'Bread', category: 'Grains & Cereals', unit: 'loaf', days: 3 }
    ],
    "8901234567009": [
        { name: 'Rice', category: 'Grains & Cereals', unit: 'kg', days: 9125 }
    ],
    "8901234567010": [
        { name: 'Flour', category: 'Grains & Cereals', unit: 'kg', days: 365 }
    ],
    "8901234567011": [
        { name: 'Pasta', category: 'Grains & Cereals', unit: 'g', days: 730 }
    ],
    "8901234567012": [
        { name: 'Oats', category: 'Grains & Cereals', unit: 'kg', days: 730 }
    ],
    
    // Vegetables
    "8901234567013": [
        { name: 'Tomato', category: 'Vegetables', unit: 'kg', days: 7 }
    ],
    "8901234567014": [
        { name: 'Onion', category: 'Vegetables', unit: 'kg', days: 60 },
        { name: 'Potato', category: 'Vegetables', unit: 'kg', days: 60 }
    ],
    "8901234567016": [
        { name: 'Carrot', category: 'Vegetables', unit: 'kg', days: 21 }
    ],
    "8901234567017": [
        { name: 'Spinach', category: 'Vegetables', unit: 'g', days: 5 }
    ],
    
    // Fruits
    "8901234567018": [
        { name: 'Apple', category: 'Fruits', unit: 'kg', days: 42 }
    ],
    "8901234567019": [
        { name: 'Banana', category: 'Fruits', unit: 'bunch', days: 7 }
    ],
    "8901234567020": [
        { name: 'Orange', category: 'Fruits', unit: 'kg', days: 30 }
    ],
    "8901234567021": [
        { name: 'Mango', category: 'Fruits', unit: 'kg', days: 10 }
    ],
    "8901234567022": [
        { name: 'Grapes', category: 'Fruits', unit: 'kg', days: 10 }
    ],
    
    // Oils & Condiments
    "8901234567023": [
        { name: 'Cooking Oil', category: 'Oils & Condiments', unit: 'L', days: 730 }
    ],
    "8901234567024": [
        { name: 'Honey', category: 'Oils & Condiments', unit: 'jar', days: 3650 }
    ],
    "8901234567025": [
        { name: 'Jam', category: 'Oils & Condiments', unit: 'jar', days: 365 }
    ],
    
    // Snacks & Bakery
    "8901234567026": [
        { name: 'Biscuits', category: 'Snacks & Bakery', unit: 'packet', days: 180 }
    ],
    "8901234567027": [
        { name: 'Chips', category: 'Snacks & Bakery', unit: 'packet', days: 365 }
    ],
    "8901234567028": [
        { name: 'Cake', category: 'Snacks & Bakery', unit: 'pcs', days: 3 }
    ],
    
    // Beverages
    "8901234567029": [
        { name: 'Coffee', category: 'Beverages', unit: 'packet', days: 365 }
    ],
    "8901234567030": [
        { name: 'Tea', category: 'Beverages', unit: 'packet', days: 730 }
    ],
    "8901234567031": [
        { name: 'Juice', category: 'Beverages', unit: 'L', days: 180 }
    ],
    
    // Frozen Foods
    "8901234567032": [
        { name: 'Frozen Vegetables', category: 'Frozen Foods', unit: 'g', days: 365 }
    ],
    "8901234567033": [
        { name: 'Frozen Pizza', category: 'Frozen Foods', unit: 'pcs', days: 180 }
    ]
};

/**
 * Search items by barcode
 * @param {string} barcode - Barcode number to search for
 * @returns {Array} - Array of items associated with the barcode, or empty array if not found
 */
export const searchItemsByBarcode = (barcode) => {
    if (!barcode || typeof barcode !== 'string') return [];
    
    const cleanBarcode = barcode.trim();
    return barcodeDatabase[cleanBarcode] || [];
};

/**
 * Get all available barcodes
 * @returns {string[]} - Array of all barcode keys
 */
export const getAllBarcodes = () => {
    return Object.keys(barcodeDatabase);
};

/**
 * Check if barcode exists in database
 * @param {string} barcode - Barcode to check
 * @returns {boolean} - True if barcode exists, false otherwise
 */
export const barcodeExists = (barcode) => {
    return barcode && barcodeDatabase.hasOwnProperty(barcode.trim());
};
