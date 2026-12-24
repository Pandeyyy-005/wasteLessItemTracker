// Smart category mapping based on item keywords
export const categoryMapping = {
    // Dairy & Milk Products (checked first for priority)
    "Dairy": [
        "milk", "yogurt", "curd", "paneer", "cheese", "butter", "ghee",
        "cream", "condensed milk", "dahi", "lassi", "ice cream", "mozzarella",
        "cottage cheese", "whey", "buttermilk"
    ],

    // Vegetables
    "Vegetables": [
        "tomato", "onion", "potato", "carrot", "cucumber", "lettuce", "spinach",
        "broccoli", "capsicum", "bell pepper", "cauliflower", "cabbage", "beet",
        "radish", "peas", "beans", "okra", "lady finger", "eggplant", "brinjal",
        "pumpkin", "squash", "zucchini", "celery", "kale", "bok choy", "garlic"
    ],

    // Fruits
    "Fruits": [
        "apple", "banana", "orange", "mango", "grapes", "strawberry", "blueberry",
        "watermelon", "melon", "pineapple", "papaya", "guava", "pomegranate",
        "kiwi", "lemon", "lime", "grapefruit", "pear", "peach", "apricot",
        "cherry", "coconut", "avocado", "dragon fruit", "passion fruit"
    ],

    // Meat & Protein
    "Meat & Protein": [
        "chicken", "mutton", "lamb", "beef", "pork", "fish", "salmon", "tuna",
        "shrimp", "prawn", "crab", "egg", "eggs", "tofu", "tempeh", "seitan", "lentils",
        "chickpeas", "kidney beans", "black beans", "meat", "meat extract"
    ],

    // Grains & Cereals
    "Grains & Cereals": [
        "rice", "wheat", "oats", "barley", "millet", "corn", "maize", "rye",
        "flour", "whole wheat", "brown rice", "white rice", "basmati", "jasmine",
        "pasta", "noodles", "semolina", "suji", "cereal", "bread", "toast"
    ],

    // Oils & Condiments
    "Oils & Condiments": [
        "oil", "mayonnaise", "ketchup", "mustard", "soy sauce",
        "vinegar", "salad dressing", "peanut butter", "tahini", "honey", "jam",
        "jelly", "marmalade", "sauce", "paste", "seasoning", "spice", "salt",
        "pepper", "chili", "curry paste", "coconut oil", "olive oil"
    ],

    // Snacks & Bakery
    "Snacks & Bakery": [
        "biscuit", "cookie", "cracker", "chips", "popcorn", "nuts", "almonds",
        "cashew", "peanuts", "granola", "cereal bar", "energy bar", "chocolate",
        "candy", "sweets", "cake", "donut", "pastry", "pie", "croissant", "muffin"
    ],

    // Spices & Seasonings
    "Spices & Seasonings": [
        "cumin", "coriander", "turmeric", "chili", "paprika", "ginger", "garlic",
        "cardamom", "cinnamon", "clove", "nutmeg", "black pepper", "white pepper",
        "fenugreek", "asafoetida", "bay leaf", "thyme", "oregano", "basil",
        "salt", "sugar", "powder", "spice mix", "garam masala"
    ],

    // Beverages
    "Beverages": [
        "juice", "coffee", "tea", "water", "soda", "soft drink", "cola",
        "energy drink", "sports drink", "coconut water", "smoothie", "shake",
        "wine", "beer", "alcohol", "cider", "lemonade"
    ],

    // Frozen Foods
    "Frozen Foods": [
        "frozen", "popsicle",
        "frozen vegetables", "frozen fruit",
        "frozen meat", "frozen chicken", "frozen fish", "frozen bread", "frozen pizza"
    ],

    // Canned & Packaged
    "Canned & Packaged": [
        "canned", "can", "jar", "tin", "packed", "package", "packaged",
        "vacuum sealed", "pickle", "preserve", "soup", "beans", "vegetables",
        "fruit", "tuna", "salmon", "sardine"
    ],

    // Dairy Alternatives
    "Dairy Alternatives": [
        "soy milk", "almond milk", "oat milk", "coconut milk", "rice milk",
        "hazelnut milk", "cashew milk", "vegan", "dairy free"
    ],

    // Baby Food
    "Baby Food": [
        "baby", "infant", "formula", "cereal", "puree", "food pouch", "nutrition"
    ]
};

/**
 * Auto-detect category based on item name
 * @param {string} itemName - Name of the item
 * @returns {string} - Detected category or 'Uncategorized'
 */
export const detectCategory = (itemName) => {
    if (!itemName || typeof itemName !== 'string') return 'Uncategorized';
    
    const normalizedName = itemName.toLowerCase().trim();
    
    // Find matching category
    for (const [category, keywords] of Object.entries(categoryMapping)) {
        for (const keyword of keywords) {
            if (normalizedName.includes(keyword)) {
                return category;
            }
        }
    }
    
    return 'Uncategorized';
};

/**
 * Get all available categories
 * @returns {string[]} - Array of all category names
 */
export const getAllCategories = () => {
    return Object.keys(categoryMapping).sort();
};

/**
 * Predefined common items with their correct categories
 * This ensures each item always has the correct category and shelf life
 */
export const predefinedItems = [
    // Dairy
    { name: 'Milk', category: 'Dairy', unit: 'L' },
    { name: 'Yogurt', category: 'Dairy', unit: 'cup' },
    { name: 'Curd (Dahi)', category: 'Dairy', unit: 'cup' },
    { name: 'Butter', category: 'Dairy', unit: 'g' },
    { name: 'Cheese', category: 'Dairy', unit: 'g' },
    { name: 'Paneer', category: 'Dairy', unit: 'g' },
    { name: 'Ghee', category: 'Dairy', unit: 'ml' },
    
    // Meat & Protein
    { name: 'Eggs', category: 'Meat & Protein', unit: 'pcs' },
    { name: 'Chicken (Fresh)', category: 'Meat & Protein', unit: 'kg' },
    { name: 'Chicken (Frozen)', category: 'Frozen Foods', unit: 'kg' },
    { name: 'Mutton', category: 'Meat & Protein', unit: 'kg' },
    { name: 'Fish', category: 'Meat & Protein', unit: 'kg' },
    { name: 'Tofu', category: 'Meat & Protein', unit: 'g' },
    
    // Grains & Cereals
    { name: 'Bread', category: 'Grains & Cereals', unit: 'loaf' },
    { name: 'Rice', category: 'Grains & Cereals', unit: 'kg' },
    { name: 'Flour', category: 'Grains & Cereals', unit: 'kg' },
    { name: 'Pasta', category: 'Grains & Cereals', unit: 'g' },
    { name: 'Oats', category: 'Grains & Cereals', unit: 'kg' },
    
    // Vegetables
    { name: 'Tomato', category: 'Vegetables', unit: 'kg' },
    { name: 'Onion', category: 'Vegetables', unit: 'kg' },
    { name: 'Potato', category: 'Vegetables', unit: 'kg' },
    { name: 'Carrot', category: 'Vegetables', unit: 'kg' },
    { name: 'Cucumber', category: 'Vegetables', unit: 'pcs' },
    { name: 'Spinach', category: 'Vegetables', unit: 'g' },
    { name: 'Broccoli', category: 'Vegetables', unit: 'g' },
    { name: 'Capsicum', category: 'Vegetables', unit: 'pcs' },
    
    // Fruits
    { name: 'Apple', category: 'Fruits', unit: 'kg' },
    { name: 'Banana', category: 'Fruits', unit: 'bunch' },
    { name: 'Orange', category: 'Fruits', unit: 'kg' },
    { name: 'Mango', category: 'Fruits', unit: 'kg' },
    { name: 'Grapes', category: 'Fruits', unit: 'kg' },
    { name: 'Watermelon', category: 'Fruits', unit: 'pcs' },
    
    // Oils & Condiments
    { name: 'Cooking Oil', category: 'Oils & Condiments', unit: 'L' },
    { name: 'Olive Oil', category: 'Oils & Condiments', unit: 'ml' },
    { name: 'Honey', category: 'Oils & Condiments', unit: 'jar' },
    { name: 'Jam', category: 'Oils & Condiments', unit: 'jar' },
    
    // Snacks & Bakery
    { name: 'Biscuits', category: 'Snacks & Bakery', unit: 'packet' },
    { name: 'Chips', category: 'Snacks & Bakery', unit: 'packet' },
    { name: 'Cake', category: 'Snacks & Bakery', unit: 'pcs' },
    { name: 'Donut', category: 'Snacks & Bakery', unit: 'pcs' },
    
    // Beverages
    { name: 'Coffee', category: 'Beverages', unit: 'packet' },
    { name: 'Tea', category: 'Beverages', unit: 'packet' },
    { name: 'Juice', category: 'Beverages', unit: 'L' },
    
    // Frozen Foods
    { name: 'Frozen Vegetables', category: 'Frozen Foods', unit: 'g' },
    { name: 'Frozen Pizza', category: 'Frozen Foods', unit: 'pcs' },
];

/**
 * Map item name to its correct category
 * @param {string} itemName - Name of the item
 * @returns {string} - Correct category for the item
 */
export const getItemCategory = (itemName) => {
    if (!itemName) return 'Uncategorized';
    
    const item = predefinedItems.find(i => i.name.toLowerCase() === itemName.toLowerCase());
    if (item) return item.category;
    
    // Fallback to auto-detect
    return detectCategory(itemName);
};
