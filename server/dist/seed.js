import dotenv from 'dotenv';
import { initDb, pool } from './db.js';
import { slugify } from './utils/slugify.js';
dotenv.config();
const INITIAL_CATEGORIES = [
    { name: 'Pudding', description: 'Creamy chocolate, fruit, and custard puddings.', imageUrl: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80' },
    { name: 'Desserts', description: 'Sweet treats for every craving.', imageUrl: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=600&q=80' },
    { name: 'Mousse', description: 'Light and airy whipped desserts.', imageUrl: 'https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?w=600&q=80' },
    { name: 'Sandwiches', description: 'Grilled, club, and cold cafe sandwiches.', imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80' },
    { name: 'Burgers', description: 'Juicy veg, chicken, and smash burgers.', imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80' },
    { name: 'Pizza', description: 'Classic, pan, and thin-crust pizzas.', imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80' },
    { name: 'Pasta and Noodles', description: 'Creamy pastas and wok-tossed noodles.', imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&q=80' },
    { name: 'Beverages and Drinks', description: 'Iced coffees, mocktails, and teas.', imageUrl: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&q=80' },
    { name: 'Snacks and Starters', description: 'Crispy bites and party appetizers.', imageUrl: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=600&q=80' },
    { name: 'Breakfast', description: 'Morning favorites from pancakes to toast.', imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&q=80' },
    { name: 'Wraps and Rolls', description: 'Kathi rolls, burritos, and fresh wraps.', imageUrl: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&q=80' },
    { name: 'Cakes and Bakery', description: 'Soft cakes, cupcakes, and baked goods.', imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&q=80' },
    { name: 'Street Food', description: 'Popular street-style snacks and chaats.', imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80' },
    { name: 'Rice and Main Course', description: 'Hearty meals, curries, and rice dishes.', imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80' },
    { name: 'Ice Cream', description: 'Scoops, kulfis, and frozen treats.', imageUrl: 'https://images.unsplash.com/photo-1560008581-09826d1de69e?w=600&q=80' },
    { name: 'Shakes and Smoothies', description: 'Thick shakes and fruit smoothies.', imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600&q=80' },
    { name: 'Salads', description: 'Fresh garden, pasta, and fruit salads.', imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80' },
    { name: 'Soups', description: 'Warm comforting soups for any day.', imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80' },
    { name: 'Indian Sweets', description: 'Traditional mithai and festive sweets.', imageUrl: 'https://images.unsplash.com/photo-1589119908995-c6837fa14848?w=600&q=80' },
    { name: 'Other Foods', description: 'Sauces, dips, and miscellaneous recipes.', imageUrl: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600&q=80' },
];
const INITIAL_INGREDIENTS = [
    ['Milk', 'ml', 'Dairy'],
    ['Sugar', 'grams', 'Dry Goods'],
    ['Cocoa Powder', 'tbsp', 'Baking'],
    ['Cornflour', 'tbsp', 'Dry Goods'],
    ['Butter', 'grams', 'Dairy'],
    ['Dark Chocolate', 'grams', 'Baking'],
    ['Fresh Cream', 'ml', 'Dairy'],
    ['Bread', 'pieces', 'Bakery'],
    ['Cheese', 'grams', 'Dairy'],
    ['Mayonnaise', 'tbsp', 'Condiments'],
    ['Mango', 'pieces', 'Fruits'],
];
async function seed() {
    await initDb();
    console.log('Connected to MySQL and tables ready.');
    for (const cat of INITIAL_CATEGORIES) {
        await pool.query('INSERT IGNORE INTO categories (name, slug, description, imageUrl, isDefault) VALUES (?, ?, ?, ?, TRUE)', [cat.name, slugify(cat.name), cat.description, cat.imageUrl]);
    }
    console.log('Seeded 20 categories.');
    for (const [name, unit, cat] of INITIAL_INGREDIENTS) {
        await pool.query('INSERT IGNORE INTO ingredients (name, defaultUnit, category) VALUES (?, ?, ?)', [name, unit, cat]);
    }
    console.log('Seeded core ingredients.');
    const [puddingRows] = await pool.query('SELECT id FROM categories WHERE slug = ?', ['pudding']);
    const [sandwichRows] = await pool.query('SELECT id FROM categories WHERE slug = ?', ['sandwiches']);
    if (puddingRows[0]) {
        await pool.query(`INSERT IGNORE INTO recipes (
        title, slug, description, imageUrl, categoryId, prepTimeMinutes, cookTimeMinutes, totalTimeMinutes,
        difficulty, servings, cuisine, tags, ingredientGroups, steps, equipment, videoReferences,
        storageInstructions, shelfLife, requiresRefrigeration, servingSuggestions, variations, personalNotes, isFavourite
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`, [
            'Classic Chocolate Pudding',
            'classic-chocolate-pudding',
            'Silky, rich homemade chocolate pudding thickened with cornflour — no oven needed.',
            'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&q=80',
            puddingRows[0].id,
            10,
            10,
            20,
            'Easy',
            4,
            'Continental',
            JSON.stringify(['chocolate', 'no-bake', 'dessert', 'cornflour']),
            JSON.stringify([{
                    groupName: 'Pudding Base',
                    items: [
                        { name: 'Milk', quantity: 500, unit: 'ml', notes: 'Full-fat preferred' },
                        { name: 'Sugar', quantity: 80, unit: 'grams', notes: 'Adjust to taste' },
                        { name: 'Cocoa Powder', quantity: 3, unit: 'tbsp', notes: 'Unsweetened' },
                        { name: 'Cornflour', quantity: 2.5, unit: 'tbsp', notes: 'Dissolve in a little cold milk' },
                        { name: 'Butter', quantity: 15, unit: 'grams', notes: 'For glossy finish' },
                    ],
                }]),
            JSON.stringify([
                { stepNumber: 1, instruction: 'Mix cocoa powder, sugar, and cornflour in a saucepan. Gradually whisk in cold milk until smooth.', durationMinutes: 3, tip: 'Always mix cornflour into cold milk first to avoid lumps.' },
                { stepNumber: 2, instruction: 'Cook over medium-low heat stirring constantly until thickened.', temperature: 'Medium-low heat', durationMinutes: 7, tip: 'Keep stirring so the bottom does not scorch.' },
                { stepNumber: 3, instruction: 'Remove from heat, stir in butter until glossy, pour into bowls and chill.', durationMinutes: 2 },
            ]),
            JSON.stringify(['Saucepan', 'Whisk', 'Measuring spoons', 'Serving bowls', 'Refrigerator']),
            JSON.stringify([]),
            'Cover surface directly with cling film to prevent a skin.',
            '3 days refrigerated',
            true,
            'Serve chilled with whipped cream or shaved dark chocolate.',
            'Add 1/2 tsp instant coffee powder for a mocha pudding.',
            'Add your favorite YouTube or Instagram tutorial link here.',
        ]);
    }
    if (sandwichRows[0]) {
        await pool.query(`INSERT IGNORE INTO recipes (
        title, slug, description, imageUrl, categoryId, prepTimeMinutes, cookTimeMinutes, totalTimeMinutes,
        difficulty, servings, cuisine, tags, ingredientGroups, steps, equipment, videoReferences,
        storageInstructions, shelfLife, requiresRefrigeration, servingSuggestions, variations, isBookmarked
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`, [
            'Cafe-Style Grilled Cheese Sandwich',
            'cafe-style-grilled-cheese-sandwich',
            'Crispy golden buttered bread filled with creamy mayonnaise and melted cheese.',
            'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&q=80',
            sandwichRows[0].id,
            5,
            8,
            13,
            'Easy',
            2,
            'Cafe',
            JSON.stringify(['sandwich', 'quick', 'cheese', 'breakfast']),
            JSON.stringify([{
                    groupName: 'Main Ingredients',
                    items: [
                        { name: 'Bread', quantity: 4, unit: 'pieces', notes: 'Sandwich or sourdough' },
                        { name: 'Cheese', quantity: 80, unit: 'grams', notes: 'Cheddar or mozzarella blend' },
                        { name: 'Mayonnaise', quantity: 2, unit: 'tbsp' },
                        { name: 'Butter', quantity: 20, unit: 'grams', notes: 'Softened for spreading' },
                    ],
                }]),
            JSON.stringify([
                { stepNumber: 1, instruction: 'Spread mayonnaise inside the bread slices and butter on the outside.', durationMinutes: 2 },
                { stepNumber: 2, instruction: 'Layer grated cheese generously between the slices.', durationMinutes: 1 },
                { stepNumber: 3, instruction: 'Toast on a pan over medium-low heat until golden brown and melted.', temperature: 'Medium-low heat', durationMinutes: 6, tip: 'Cover with a lid for 1 minute to melt cheese evenly.' },
            ]),
            JSON.stringify(['Non-stick pan', 'Spatula', 'Butter knife']),
            JSON.stringify([]),
            'Best enjoyed fresh and hot.',
            'Eat immediately',
            false,
            'Serve with tomato ketchup or warm tomato soup.',
            'Add finely chopped onion, capsicum, and sweet corn for a cafe veg grill.',
        ]);
    }
    console.log('MySQL seeding complete.');
    await pool.end();
}
seed().catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
});
