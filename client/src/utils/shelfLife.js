export const shelfLifeData = {
    // Pantry / Dry Goods
    "white rice": 365 * 25, // 25 years
    "brown rice": 365, // 1 year (approx for 6-12 months)
    "dry beans": 365 * 10,
    "pasta": 365 * 2,
    "flour": 365,
    "sugar": 365 * 10,
    "salt": 365 * 10,
    "honey": 365 * 10,
    "cooking oil": 365 * 2,
    "olive oil": 365 * 2,
    "peanut butter": 365 * 2,
    "canned vegetables": 365 * 5,
    "canned meat": 365 * 5,

    // Refrigerated Foods
    "milk": 7,
    "yogurt": 21,
    "curd": 14,
    "dahi": 14,
    "butter": 90,
    "eggs": 35,
    "egg": 35,
    "fresh chicken": 2,
    "chicken (fresh)": 2,
    "fresh beef": 5,
    "cooked leftovers": 4,
    "cheese": 180,
    "cheese (hard)": 180,
    "cheese (soft)": 14,
    "paneer": 7,
    "bacon": 7,
    "sausages": 2,

    // Frozen Foods
    "frozen chicken": 365,
    "chicken (frozen)": 365,
    "frozen beef": 365,
    "ground meat": 120,
    "frozen fish": 240,
    "frozen vegetables": 365,
    "frozen fruit": 365,
    "frozen bread": 180,
    "frozen pizza": 180,

    // Fresh Produce
    "bananas": 7,
    "banana": 7,
    "apples": 42, // 4-6 weeks
    "apple": 42,
    "potatoes": 60,
    "potato": 60,
    "onions": 60,
    "onion": 60,
    "tomatoes": 7,
    "tomato": 7,
    "leafy greens": 7,
    "spinach": 5,
    "broccoli": 5,
    "carrots": 21,
    "carrot": 21,
    "cucumber": 7,
    "capsicum": 10,
    "bell pepper": 10,

    // Grains & Cereals
    "bread": 3,
    "rice": 365 * 25,
    "oats": 365 * 2,
    "cereals": 365,

    // Deli
    "deli meat": 14,
    "hot dogs": 14,
    "tofu": 7,

    // Bakery & Snacks  
    "biscuits": 365,
    "cookies": 365,
    "crackers": 365,
    "chips": 365,
    "cake": 3,
    "donut": 2,
    "pastry": 2,
    "muffin": 3
};

const parseDateString = (dateStr) => {
    if (!dateStr) return null;

    // Support common date formats like YYYY-MM-DD and DD-MM-YYYY
    const ddmmyyyy = /^\s*(\d{2})-(\d{2})-(\d{4})\s*$/;
    const match = dateStr.match(ddmmyyyy);
    if (match) {
        const [, dd, mm, yyyy] = match;
        return new Date(`${yyyy}-${mm}-${dd}`);
    }

    return new Date(dateStr);
};

export const calculateExpiryDate = (itemName, purchaseDate) => {
    if (!itemName || !purchaseDate) return '';

    const normalizedName = itemName.toLowerCase().trim();
    let daysToAdd = 7; // Default fallback

    // Simple keyword matching
    for (const [key, days] of Object.entries(shelfLifeData)) {
        if (normalizedName.includes(key)) {
            daysToAdd = days;
            break;
        }
    }

    // If no match found, try to guess category keywords
    if (daysToAdd === 7) {
        if (normalizedName.includes('canned')) daysToAdd = 730; // 2 years
        else if (normalizedName.includes('frozen')) daysToAdd = 180; // 6 months
        else if (normalizedName.includes('fresh')) daysToAdd = 3;
    }

    const date = parseDateString(purchaseDate);
    if (Number.isNaN(date.getTime())) return '';

    date.setDate(date.getDate() + daysToAdd);

    return date.toISOString().split('T')[0]; // Return yyyy-mm-dd
};
