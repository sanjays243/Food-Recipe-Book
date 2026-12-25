import dotenv from 'dotenv';
import type { RowDataPacket } from 'mysql2';
import { initDb, pool } from './db.js';
import { slugify } from './utils/slugify.js';

dotenv.config();

interface SeedRecipe {
  categorySlug: string;
  title: string;
  description: string;
  imageUrl: string;
  prep: number;
  cook: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  servings: number;
  cuisine: string;
  tags: string[];
  ingredients: Array<{ name: string; quantity?: number; unit: string; notes?: string }>;
  steps: Array<{ instruction: string; temperature?: string; durationMinutes?: number; tip?: string }>;
  equipment: string[];
  storage: string;
  shelfLife: string;
  refrigerate: boolean;
}

const RECIPES: SeedRecipe[] = [
  // 1. Pudding
  {
    categorySlug: 'pudding',
    title: 'Mango Pudding',
    description: 'Smooth, tropical mango pudding made with ripe mango pulp, milk, and cornflour.',
    imageUrl: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=800&q=80',
    prep: 10, cook: 8, difficulty: 'Easy', servings: 4, cuisine: 'Dessert',
    tags: ['mango', 'pudding', 'chilled', 'summer'],
    ingredients: [
      { name: 'Mango', quantity: 2, unit: 'pieces', notes: 'Ripe, pureed' },
      { name: 'Milk', quantity: 300, unit: 'ml' },
      { name: 'Sugar', quantity: 50, unit: 'grams' },
      { name: 'Cornflour', quantity: 2, unit: 'tbsp' },
    ],
    steps: [
      { instruction: 'Blend ripe mango into a smooth puree.', durationMinutes: 3 },
      { instruction: 'Whisk milk, sugar, and cornflour together until lump-free, then simmer until thickened.', temperature: 'Medium-low heat', durationMinutes: 6 },
      { instruction: 'Fold in the mango puree, pour into bowls, and chill for 2 hours.', durationMinutes: 2 },
    ],
    equipment: ['Blender', 'Saucepan', 'Whisk', 'Serving bowls'],
    storage: 'Keep covered in the refrigerator.', shelfLife: '2–3 days', refrigerate: true,
  },
  {
    categorySlug: 'pudding',
    title: 'Caramel Pudding',
    description: 'Silky custard pudding topped with glossy golden caramel sauce.',
    imageUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&q=80',
    prep: 10, cook: 25, difficulty: 'Medium', servings: 4, cuisine: 'French',
    tags: ['caramel', 'pudding', 'custard'],
    ingredients: [
      { name: 'Milk', quantity: 400, unit: 'ml' },
      { name: 'Sugar', quantity: 100, unit: 'grams', notes: 'Split for caramel and custard' },
      { name: 'Cornflour', quantity: 2, unit: 'tbsp' },
      { name: 'Vanilla Essence', quantity: 1, unit: 'tsp' },
    ],
    steps: [
      { instruction: 'Melt half the sugar in a pan until amber caramel forms, then coat the bottom of ramekins.', durationMinutes: 5 },
      { instruction: 'Simmer milk, remaining sugar, and cornflour until smooth and thickened.', temperature: 'Low heat', durationMinutes: 10 },
      { instruction: 'Pour over caramel, cool, and refrigerate until set.', durationMinutes: 5 },
    ],
    equipment: ['Saucepan', 'Ramekins', 'Whisk'],
    storage: 'Refrigerate covered.', shelfLife: '3 days', refrigerate: true,
  },
  {
    categorySlug: 'pudding',
    title: 'Vanilla Pudding',
    description: 'Classic creamy homemade vanilla pudding with a velvety texture.',
    imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=80',
    prep: 5, cook: 10, difficulty: 'Easy', servings: 4, cuisine: 'Continental',
    tags: ['vanilla', 'pudding', 'classic'],
    ingredients: [
      { name: 'Milk', quantity: 500, unit: 'ml' },
      { name: 'Sugar', quantity: 70, unit: 'grams' },
      { name: 'Cornflour', quantity: 3, unit: 'tbsp' },
      { name: 'Butter', quantity: 15, unit: 'grams' },
      { name: 'Vanilla Essence', quantity: 1.5, unit: 'tsp' },
    ],
    steps: [
      { instruction: 'Whisk cold milk, sugar, and cornflour in a saucepan.', durationMinutes: 2 },
      { instruction: 'Cook over medium-low heat stirring constantly until thick.', temperature: 'Medium-low heat', durationMinutes: 8 },
      { instruction: 'Remove from heat, stir in butter and vanilla, then chill.', durationMinutes: 2 },
    ],
    equipment: ['Saucepan', 'Whisk', 'Bowls'],
    storage: 'Cover directly with cling film.', shelfLife: '3 days', refrigerate: true,
  },
  {
    categorySlug: 'pudding',
    title: 'Bread Pudding',
    description: 'Warm comforting baked bread pudding with milk, butter, sugar, and cinnamon.',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&q=80',
    prep: 10, cook: 30, difficulty: 'Easy', servings: 4, cuisine: 'British',
    tags: ['bread', 'pudding', 'baked'],
    ingredients: [
      { name: 'Bread', quantity: 6, unit: 'pieces', notes: 'Cubed' },
      { name: 'Milk', quantity: 400, unit: 'ml' },
      { name: 'Sugar', quantity: 80, unit: 'grams' },
      { name: 'Butter', quantity: 30, unit: 'grams', notes: 'Melted' },
    ],
    steps: [
      { instruction: 'Arrange buttered bread cubes in a baking dish.', durationMinutes: 5 },
      { instruction: 'Pour warm milk and sugar mixture over bread and soak 10 minutes.', durationMinutes: 10 },
      { instruction: 'Bake until golden and set.', temperature: '180°C', durationMinutes: 25 },
    ],
    equipment: ['Baking dish', 'Oven', 'Mixing bowl'],
    storage: 'Refrigerate in an airtight container.', shelfLife: '3 days', refrigerate: true,
  },

  // 2. Desserts
  {
    categorySlug: 'desserts',
    title: 'No-Bake Oreo Cheesecake Cup',
    description: 'Layered crushed Oreo base topped with whipped cream cheese filling.',
    imageUrl: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=800&q=80',
    prep: 15, cook: 0, difficulty: 'Easy', servings: 4, cuisine: 'Cafe',
    tags: ['oreo', 'cheesecake', 'no-bake', 'dessert'],
    ingredients: [
      { name: 'Oreo Biscuits', quantity: 12, unit: 'pieces' },
      { name: 'Butter', quantity: 30, unit: 'grams' },
      { name: 'Fresh Cream', quantity: 200, unit: 'ml' },
      { name: 'Sugar', quantity: 40, unit: 'grams' },
    ],
    steps: [
      { instruction: 'Crush Oreos and mix with melted butter; press into serving cups.', durationMinutes: 5 },
      { instruction: 'Whip fresh cream and sugar until soft peaks form.', durationMinutes: 5 },
      { instruction: 'Pipe cream over the Oreo base and chill for 1 hour.', durationMinutes: 5 },
    ],
    equipment: ['Mixing bowl', 'Whisk', 'Serving cups'],
    storage: 'Keep chilled.', shelfLife: '2 days', refrigerate: true,
  },
  {
    categorySlug: 'desserts',
    title: 'Classic Tiramisu',
    description: 'Coffee-soaked biscuits layered with sweet mascarpone cream and cocoa dusting.',
    imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&q=80',
    prep: 20, cook: 0, difficulty: 'Medium', servings: 4, cuisine: 'Italian',
    tags: ['tiramisu', 'coffee', 'italian', 'dessert'],
    ingredients: [
      { name: 'Fresh Cream', quantity: 250, unit: 'ml' },
      { name: 'Cocoa Powder', quantity: 2, unit: 'tbsp' },
      { name: 'Sugar', quantity: 60, unit: 'grams' },
    ],
    steps: [
      { instruction: 'Prepare chilled brewed coffee in a shallow bowl.', durationMinutes: 5 },
      { instruction: 'Whip cream and sugar until fluffy.', durationMinutes: 5 },
      { instruction: 'Alternate layers of dipped biscuits and cream, dust with cocoa, and chill.', durationMinutes: 10 },
    ],
    equipment: ['Glass dish', 'Whisk', 'Sieve'],
    storage: 'Refrigerate covered.', shelfLife: '3 days', refrigerate: true,
  },

  // 3. Mousse
  {
    categorySlug: 'mousse',
    title: 'Rich Chocolate Mousse',
    description: 'Light, airy, cafe-style dark chocolate mousse using just 3 ingredients.',
    imageUrl: 'https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?w=800&q=80',
    prep: 15, cook: 5, difficulty: 'Easy', servings: 4, cuisine: 'French',
    tags: ['chocolate', 'mousse', 'dessert'],
    ingredients: [
      { name: 'Dark Chocolate', quantity: 150, unit: 'grams' },
      { name: 'Fresh Cream', quantity: 250, unit: 'ml' },
      { name: 'Sugar', quantity: 30, unit: 'grams' },
    ],
    steps: [
      { instruction: 'Melt dark chocolate gently and let cool slightly.', durationMinutes: 5 },
      { instruction: 'Whip fresh cream and sugar until soft peaks form.', durationMinutes: 5 },
      { instruction: 'Gently fold melted chocolate into cream and chill for 2 hours.', durationMinutes: 5 },
    ],
    equipment: ['Mixing bowls', 'Whisk', 'Spatula'],
    storage: 'Cover and refrigerate.', shelfLife: '3 days', refrigerate: true,
  },

  // 4. Sandwiches
  {
    categorySlug: 'sandwiches',
    title: 'Veg Club Sandwich',
    description: 'Triple-layered cafe club sandwich with crunchy veggies, mayo, and melted cheese.',
    imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&q=80',
    prep: 10, cook: 5, difficulty: 'Easy', servings: 2, cuisine: 'Cafe',
    tags: ['sandwich', 'club', 'veg', 'quick'],
    ingredients: [
      { name: 'Bread', quantity: 6, unit: 'pieces' },
      { name: 'Mayonnaise', quantity: 3, unit: 'tbsp' },
      { name: 'Cheese', quantity: 60, unit: 'grams' },
      { name: 'Butter', quantity: 20, unit: 'grams' },
    ],
    steps: [
      { instruction: 'Toast bread slices lightly with butter.', durationMinutes: 3 },
      { instruction: 'Spread mayonnaise and layer cucumber, tomato, lettuce, and cheese.', durationMinutes: 5 },
      { instruction: 'Stack into 3 layers, secure with toothpicks, and slice diagonally.', durationMinutes: 2 },
    ],
    equipment: ['Pan', 'Knife', 'Cutting board'],
    storage: 'Best served fresh.', shelfLife: 'Same day', refrigerate: false,
  },

  // 5. Burgers
  {
    categorySlug: 'burgers',
    title: 'Crispy Veg Cheese Burger',
    description: 'Golden crispy vegetable patty stacked with lettuce, cheese, and creamy mayo.',
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
    prep: 15, cook: 12, difficulty: 'Easy', servings: 2, cuisine: 'Fast Food',
    tags: ['burger', 'veg', 'cheese', 'crispy'],
    ingredients: [
      { name: 'Burger Buns', quantity: 2, unit: 'pieces' },
      { name: 'Cheese', quantity: 2, unit: 'pieces' },
      { name: 'Mayonnaise', quantity: 2, unit: 'tbsp' },
      { name: 'Butter', quantity: 15, unit: 'grams' },
    ],
    steps: [
      { instruction: 'Toast burger buns lightly in butter until golden.', durationMinutes: 3 },
      { instruction: 'Pan-fry crispy veg patties until golden on both sides.', durationMinutes: 8 },
      { instruction: 'Assemble bun, mayo, lettuce, patty, cheese slice, and top bun.', durationMinutes: 2 },
    ],
    equipment: ['Non-stick pan', 'Spatula'],
    storage: 'Enjoy hot immediately.', shelfLife: 'Eat fresh', refrigerate: false,
  },

  // 6. Pizza
  {
    categorySlug: 'pizza',
    title: 'Margherita Cheese Pizza',
    description: 'Classic crispy crust pizza topped with tangy tomato sauce, mozzarella, and basil.',
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
    prep: 15, cook: 15, difficulty: 'Medium', servings: 2, cuisine: 'Italian',
    tags: ['pizza', 'margherita', 'cheese'],
    ingredients: [
      { name: 'Pizza Base', quantity: 1, unit: 'pieces' },
      { name: 'Cheese', quantity: 150, unit: 'grams', notes: 'Mozzarella' },
      { name: 'Tomato Sauce', quantity: 4, unit: 'tbsp' },
    ],
    steps: [
      { instruction: 'Spread tomato sauce evenly over the pizza base.', durationMinutes: 3 },
      { instruction: 'Top generously with grated mozzarella cheese.', durationMinutes: 2 },
      { instruction: 'Bake until crust is crisp and cheese is bubbling.', temperature: '220°C', durationMinutes: 12 },
    ],
    equipment: ['Oven', 'Baking tray', 'Pizza cutter'],
    storage: 'Refrigerate leftovers in airtight box.', shelfLife: '2 days', refrigerate: true,
  },

  // 7. Pasta and Noodles
  {
    categorySlug: 'pasta-and-noodles',
    title: 'Creamy Alfredo White Sauce Pasta',
    description: 'Rich butter-garlic cream sauce tossed with penne pasta and melted cheese.',
    imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&q=80',
    prep: 10, cook: 15, difficulty: 'Easy', servings: 2, cuisine: 'Italian',
    tags: ['pasta', 'white sauce', 'alfredo', 'cheese'],
    ingredients: [
      { name: 'Pasta', quantity: 200, unit: 'grams' },
      { name: 'Milk', quantity: 300, unit: 'ml' },
      { name: 'Butter', quantity: 30, unit: 'grams' },
      { name: 'Cheese', quantity: 50, unit: 'grams' },
    ],
    steps: [
      { instruction: 'Boil pasta in salted water until al dente and drain.', durationMinutes: 10 },
      { instruction: 'Melt butter, sauté garlic, whisk in milk and simmer until creamy.', durationMinutes: 5 },
      { instruction: 'Toss pasta and cheese into the sauce and serve warm.', durationMinutes: 2 },
    ],
    equipment: ['Pot', 'Pan', 'Whisk', 'Colander'],
    storage: 'Best fresh; add splash of milk when reheating.', shelfLife: '2 days', refrigerate: true,
  },

  // 8. Beverages and Drinks
  {
    categorySlug: 'beverages-and-drinks',
    title: 'Cafe Iced Cold Coffee',
    description: 'Frothy chilled cafe-style iced coffee blended with milk, sugar, and coffee.',
    imageUrl: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&q=80',
    prep: 5, cook: 0, difficulty: 'Easy', servings: 2, cuisine: 'Cafe',
    tags: ['coffee', 'iced', 'drink', 'quick'],
    ingredients: [
      { name: 'Milk', quantity: 400, unit: 'ml', notes: 'Chilled' },
      { name: 'Sugar', quantity: 2, unit: 'tbsp' },
      { name: 'Instant Coffee', quantity: 2, unit: 'tsp' },
    ],
    steps: [
      { instruction: 'Add chilled milk, coffee, sugar, and ice cubes to a blender.', durationMinutes: 2 },
      { instruction: 'Blend until thick and frothy, then pour into tall glasses.', durationMinutes: 1 },
    ],
    equipment: ['Blender', 'Tall glasses'],
    storage: 'Serve immediately.', shelfLife: 'Drink fresh', refrigerate: false,
  },

  // 9. Snacks and Starters
  {
    categorySlug: 'snacks-and-starters',
    title: 'Crispy French Fries',
    description: 'Golden crispy homemade potato fries tossed with salt and peri-peri seasoning.',
    imageUrl: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=800&q=80',
    prep: 10, cook: 15, difficulty: 'Easy', servings: 2, cuisine: 'Fast Food',
    tags: ['fries', 'snack', 'crispy', 'potato'],
    ingredients: [
      { name: 'Potatoes', quantity: 3, unit: 'pieces' },
      { name: 'Cornflour', quantity: 1, unit: 'tbsp' },
    ],
    steps: [
      { instruction: 'Cut potatoes into even sticks, rinse, and pat completely dry.', durationMinutes: 8 },
      { instruction: 'Dust lightly with cornflour and fry until golden and crisp.', durationMinutes: 10 },
      { instruction: 'Drain on paper towel and season immediately.', durationMinutes: 2 },
    ],
    equipment: ['Knife', 'Frying pan', 'Strainer'],
    storage: 'Best eaten hot.', shelfLife: 'Eat fresh', refrigerate: false,
  },

  // 10. Breakfast
  {
    categorySlug: 'breakfast',
    title: 'Fluffy Classic Pancakes',
    description: 'Soft golden breakfast pancakes topped with butter and honey or maple syrup.',
    imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&q=80',
    prep: 8, cook: 10, difficulty: 'Easy', servings: 2, cuisine: 'American',
    tags: ['pancake', 'breakfast', 'sweet'],
    ingredients: [
      { name: 'Milk', quantity: 200, unit: 'ml' },
      { name: 'Sugar', quantity: 2, unit: 'tbsp' },
      { name: 'Butter', quantity: 20, unit: 'grams' },
    ],
    steps: [
      { instruction: 'Whisk flour, milk, sugar, and melted butter into a smooth batter.', durationMinutes: 4 },
      { instruction: 'Cook ladles of batter on a greased pan until bubbles form, then flip.', durationMinutes: 6 },
    ],
    equipment: ['Mixing bowl', 'Whisk', 'Non-stick pan'],
    storage: 'Refrigerate cooked pancakes.', shelfLife: '2 days', refrigerate: true,
  },

  // 11. Wraps and Rolls
  {
    categorySlug: 'wraps-and-rolls',
    title: 'Paneer Kathi Roll',
    description: 'Flaky flatbread wrap stuffed with spiced paneer, crunchy onions, and chutney.',
    imageUrl: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=800&q=80',
    prep: 15, cook: 10, difficulty: 'Easy', servings: 2, cuisine: 'Indian',
    tags: ['wrap', 'roll', 'paneer'],
    ingredients: [
      { name: 'Paneer', quantity: 200, unit: 'grams' },
      { name: 'Mayonnaise', quantity: 2, unit: 'tbsp' },
    ],
    steps: [
      { instruction: 'Sauté spiced paneer cubes with onions and capsicum.', durationMinutes: 8 },
      { instruction: 'Spoon onto warm paratha/tortilla with mayo and roll tightly.', durationMinutes: 3 },
    ],
    equipment: ['Pan', 'Spatula'],
    storage: 'Best served warm.', shelfLife: 'Same day', refrigerate: false,
  },

  // 12. Cakes and Bakery
  {
    categorySlug: 'cakes-and-bakery',
    title: 'Moist Chocolate Sponge Cake',
    description: 'Soft, rich homemade chocolate cake perfect for birthdays or tea time.',
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80',
    prep: 15, cook: 30, difficulty: 'Medium', servings: 6, cuisine: 'Bakery',
    tags: ['cake', 'chocolate', 'bakery'],
    ingredients: [
      { name: 'Cocoa Powder', quantity: 4, unit: 'tbsp' },
      { name: 'Sugar', quantity: 150, unit: 'grams' },
      { name: 'Milk', quantity: 200, unit: 'ml' },
      { name: 'Butter', quantity: 60, unit: 'grams' },
    ],
    steps: [
      { instruction: 'Mix dry ingredients together, then whisk in milk and melted butter.', durationMinutes: 8 },
      { instruction: 'Pour into a greased tin and bake until a toothpick comes out clean.', temperature: '180°C', durationMinutes: 30 },
    ],
    equipment: ['Oven', 'Cake tin', 'Mixing bowl', 'Whisk'],
    storage: 'Store in airtight container.', shelfLife: '4 days', refrigerate: false,
  },

  // 13. Street Food
  {
    categorySlug: 'street-food',
    title: 'Crispy Aloo Tikki Chaat',
    description: 'Spiced potato patties topped with cool yogurt, tamarind chutney, and sev.',
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80',
    prep: 15, cook: 12, difficulty: 'Easy', servings: 2, cuisine: 'Indian',
    tags: ['street food', 'chaat', 'crispy'],
    ingredients: [
      { name: 'Potatoes', quantity: 3, unit: 'pieces', notes: 'Boiled & mashed' },
      { name: 'Cornflour', quantity: 2, unit: 'tbsp' },
    ],
    steps: [
      { instruction: 'Shape seasoned mashed potato and cornflour into flat patties.', durationMinutes: 6 },
      { instruction: 'Shallow-fry until crisp and golden, then top with chutneys and sev.', durationMinutes: 10 },
    ],
    equipment: ['Pan', 'Mixing bowl', 'Spatula'],
    storage: 'Serve immediately.', shelfLife: 'Eat fresh', refrigerate: false,
  },

  // 14. Rice and Main Course
  {
    categorySlug: 'rice-and-main-course',
    title: 'Veg Fried Rice',
    description: 'Aromatic wok-tossed basmati rice with crunchy vegetables and soy sauce.',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80',
    prep: 10, cook: 10, difficulty: 'Easy', servings: 2, cuisine: 'Indo-Chinese',
    tags: ['rice', 'fried rice', 'main course'],
    ingredients: [
      { name: 'Cooked Rice', quantity: 2, unit: 'cups' },
      { name: 'Soy Sauce', quantity: 2, unit: 'tbsp' },
    ],
    steps: [
      { instruction: 'Stir-fry chopped veggies over high heat for 2 minutes.', durationMinutes: 3 },
      { instruction: 'Add cold cooked rice and soy sauce, tossing well until heated through.', durationMinutes: 5 },
    ],
    equipment: ['Wok or large pan', 'Spatula'],
    storage: 'Refrigerate airtight.', shelfLife: '2 days', refrigerate: true,
  },

  // 15. Ice Cream
  {
    categorySlug: 'ice-cream',
    title: 'No-Churn Mango Ice Cream',
    description: 'Creamy homemade mango ice cream with just fresh cream and ripe mango.',
    imageUrl: 'https://images.unsplash.com/photo-1560008581-09826d1de69e?w=800&q=80',
    prep: 10, cook: 0, difficulty: 'Easy', servings: 4, cuisine: 'Dessert',
    tags: ['ice cream', 'mango', 'frozen'],
    ingredients: [
      { name: 'Mango', quantity: 2, unit: 'pieces' },
      { name: 'Fresh Cream', quantity: 250, unit: 'ml' },
      { name: 'Sugar', quantity: 60, unit: 'grams' },
    ],
    steps: [
      { instruction: 'Whip chilled fresh cream and sugar until soft peaks form.', durationMinutes: 5 },
      { instruction: 'Fold in smooth mango puree and freeze for 6 hours.', durationMinutes: 3 },
    ],
    equipment: ['Blender', 'Whisk', 'Freezer container'],
    storage: 'Keep frozen.', shelfLife: '2 weeks', refrigerate: true,
  },

  // 16. Shakes and Smoothies
  {
    categorySlug: 'shakes-and-smoothies',
    title: 'Thick Mango Milkshake',
    description: 'Creamy, refreshing summer mango shake blended with chilled milk.',
    imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=800&q=80',
    prep: 5, cook: 0, difficulty: 'Easy', servings: 2, cuisine: 'Cafe',
    tags: ['mango', 'shake', 'smoothie'],
    ingredients: [
      { name: 'Mango', quantity: 1, unit: 'pieces' },
      { name: 'Milk', quantity: 350, unit: 'ml' },
      { name: 'Sugar', quantity: 2, unit: 'tbsp' },
    ],
    steps: [
      { instruction: 'Blend chopped mango, chilled milk, and sugar until smooth.', durationMinutes: 2 },
      { instruction: 'Pour into glasses and top with diced mango.', durationMinutes: 1 },
    ],
    equipment: ['Blender', 'Glasses'],
    storage: 'Best served chilled.', shelfLife: 'Same day', refrigerate: true,
  },

  // 17. Salads
  {
    categorySlug: 'salads',
    title: 'Fresh Garden Veg Salad',
    description: 'Crisp cucumbers, tomatoes, and greens tossed with lemon dressing.',
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
    prep: 10, cook: 0, difficulty: 'Easy', servings: 2, cuisine: 'Healthy',
    tags: ['salad', 'healthy', 'fresh'],
    ingredients: [
      { name: 'Cucumber', quantity: 1, unit: 'pieces' },
      { name: 'Tomato', quantity: 2, unit: 'pieces' },
    ],
    steps: [
      { instruction: 'Chop fresh vegetables into bite-sized pieces.', durationMinutes: 5 },
      { instruction: 'Toss with lemon juice, salt, and pepper right before serving.', durationMinutes: 2 },
    ],
    equipment: ['Cutting board', 'Knife', 'Salad bowl'],
    storage: 'Keep chilled without dressing.', shelfLife: '1 day', refrigerate: true,
  },

  // 18. Soups
  {
    categorySlug: 'soups',
    title: 'Creamy Tomato Soup',
    description: 'Warm, velvety tomato soup finished with butter and black pepper.',
    imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&q=80',
    prep: 10, cook: 20, difficulty: 'Easy', servings: 2, cuisine: 'Continental',
    tags: ['soup', 'tomato', 'warm'],
    ingredients: [
      { name: 'Tomato', quantity: 4, unit: 'pieces' },
      { name: 'Butter', quantity: 15, unit: 'grams' },
      { name: 'Fresh Cream', quantity: 2, unit: 'tbsp' },
    ],
    steps: [
      { instruction: 'Simmer chopped tomatoes in butter until soft, then blend smooth.', durationMinutes: 15 },
      { instruction: 'Strain, reheat gently, season, and swirl in cream.', durationMinutes: 5 },
    ],
    equipment: ['Saucepan', 'Blender', 'Strainer'],
    storage: 'Refrigerate covered.', shelfLife: '3 days', refrigerate: true,
  },

  // 19. Indian Sweets
  {
    categorySlug: 'indian-sweets',
    title: 'Soft Gulab Jamun',
    description: 'Golden milk-solid dumplings soaked in warm cardamom sugar syrup.',
    imageUrl: 'https://images.unsplash.com/photo-1589119908995-c6837fa14848?w=800&q=80',
    prep: 15, cook: 20, difficulty: 'Medium', servings: 6, cuisine: 'Indian',
    tags: ['gulab jamun', 'indian sweet', 'mithai'],
    ingredients: [
      { name: 'Sugar', quantity: 200, unit: 'grams' },
      { name: 'Milk', quantity: 100, unit: 'ml' },
      { name: 'Butter', quantity: 20, unit: 'grams' },
    ],
    steps: [
      { instruction: 'Simmer sugar and water with cardamom for 8 minutes to make syrup.', durationMinutes: 8 },
      { instruction: 'Shape smooth dough balls and fry gently over low heat until golden.', temperature: 'Low heat', durationMinutes: 10 },
      { instruction: 'Soak warm jamuns in syrup for 1 hour before serving.', durationMinutes: 2 },
    ],
    equipment: ['Saucepan', 'Frying pan', 'Slotted spoon'],
    storage: 'Store soaked in syrup.', shelfLife: '5 days', refrigerate: true,
  },

  // 20. Other Foods
  {
    categorySlug: 'other-foods',
    title: 'Homemade Garlic Mayo Dip',
    description: 'Creamy cafe-style garlic dip for fries, wraps, sandwiches, and burgers.',
    imageUrl: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&q=80',
    prep: 5, cook: 0, difficulty: 'Easy', servings: 4, cuisine: 'Cafe',
    tags: ['dip', 'garlic', 'sauce'],
    ingredients: [
      { name: 'Mayonnaise', quantity: 4, unit: 'tbsp' },
      { name: 'Milk', quantity: 1, unit: 'tbsp' },
    ],
    steps: [
      { instruction: 'Whisk mayonnaise, minced garlic, pepper, and a splash of milk until smooth.', durationMinutes: 3 },
      { instruction: 'Chill for 15 minutes so the flavor develops.', durationMinutes: 2 },
    ],
    equipment: ['Small bowl', 'Whisk'],
    storage: 'Keep in airtight jar in fridge.', shelfLife: '4 days', refrigerate: true,
  },
];

async function run() {
  await initDb();
  let inserted = 0;

  for (const r of RECIPES) {
    const [catRows] = await pool.query<RowDataPacket[]>('SELECT id FROM categories WHERE slug = ?', [r.categorySlug]);
    if (!catRows[0]) continue;
    const slug = slugify(r.title);
    const stepsWithNum = r.steps.map((s, idx) => ({ stepNumber: idx + 1, ...s }));

    const [res] = await pool.query(
      `INSERT IGNORE INTO recipes (
        title, slug, description, imageUrl, categoryId, prepTimeMinutes, cookTimeMinutes, totalTimeMinutes,
        difficulty, servings, cuisine, tags, ingredientGroups, steps, equipment, videoReferences,
        storageInstructions, shelfLife, requiresRefrigeration
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        r.title, slug, r.description, r.imageUrl, catRows[0].id, r.prep, r.cook, r.prep + r.cook,
        r.difficulty, r.servings, r.cuisine, JSON.stringify(r.tags),
        JSON.stringify([{ groupName: 'Main Ingredients', items: r.ingredients }]),
        JSON.stringify(stepsWithNum), JSON.stringify(r.equipment), JSON.stringify([]),
        r.storage, r.shelfLife, r.refrigerate,
      ]
    );
    if ((res as { affectedRows: number }).affectedRows > 0) inserted++;

    for (const ing of r.ingredients) {
      await pool.query(
        'INSERT IGNORE INTO ingredients (name, defaultUnit, category) VALUES (?, ?, ?)',
        [ing.name, ing.unit || 'grams', 'General']
      );
    }
  }

  console.log(`Seeded ${inserted} new recipes across all 20 categories.`);
  await pool.end();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
