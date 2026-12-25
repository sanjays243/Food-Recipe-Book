export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  parentCategory?: string | null;
  isDefault?: boolean;
  recipeCount?: number;
}

export interface IngredientItem {
  name: string;
  quantity?: number;
  unit?: string;
  notes?: string;
}

export interface IngredientGroup {
  groupName: string;
  items: IngredientItem[];
}

export interface Step {
  stepNumber: number;
  instruction: string;
  temperature?: string;
  durationMinutes?: number;
  tip?: string;
}

export interface VideoReference {
  title: string;
  url: string;
  sourceName: string;
  platform: 'YouTube' | 'Instagram' | 'Other';
}

export interface Recipe {
  _id: string;
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
  category: Category | string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  totalTimeMinutes: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  servings: number;
  cuisine: string;
  tags: string[];
  ingredientGroups: IngredientGroup[];
  steps: Step[];
  equipment: string[];
  videoReferences: VideoReference[];
  storageInstructions: string;
  shelfLife: string;
  requiresRefrigeration: boolean;
  servingSuggestions: string;
  variations: string;
  personalNotes: string;
  isFavourite: boolean;
  isBookmarked: boolean;
  viewCount: number;
  lastViewedAt?: string;
  createdAt?: string;
}

export interface Ingredient {
  _id: string;
  name: string;
  defaultUnit: string;
  category: string;
  imageUrl?: string;
  inStockQty?: number;
}

export interface ShoppingListItem {
  _id: string;
  name: string;
  quantity?: number;
  unit: string;
  sourceRecipes: Array<{ _id: string; title: string }>;
  isPurchased: boolean;
}

export interface Collection {
  _id: string;
  name: string;
  description: string;
  recipes: Recipe[];
}
