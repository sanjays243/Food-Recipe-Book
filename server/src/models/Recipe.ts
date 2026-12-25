import mongoose, { Schema, Document } from 'mongoose';

export interface IIngredientItem {
  ingredient?: mongoose.Types.ObjectId;
  name: string;
  quantity?: number;
  unit?: string;
  notes?: string;
}

export interface IIngredientGroup {
  groupName: string;
  items: IIngredientItem[];
}

export interface IStep {
  stepNumber: number;
  instruction: string;
  temperature?: string;
  durationMinutes?: number;
  tip?: string;
}

export interface IVideoReference {
  title: string;
  url: string;
  sourceName: string;
  platform: 'YouTube' | 'Instagram' | 'Other';
}

export interface IRecipe extends Document {
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
  category: mongoose.Types.ObjectId;
  subcategory: mongoose.Types.ObjectId | null;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  totalTimeMinutes: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  servings: number;
  cuisine: string;
  tags: string[];
  ingredientGroups: IIngredientGroup[];
  steps: IStep[];
  equipment: string[];
  videoReferences: IVideoReference[];
  storageInstructions: string;
  shelfLife: string;
  requiresRefrigeration: boolean;
  servingSuggestions: string;
  variations: string;
  personalNotes: string;
  isFavourite: boolean;
  isBookmarked: boolean;
  viewCount: number;
  lastViewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const IngredientItemSchema = new Schema<IIngredientItem>(
  {
    ingredient: { type: Schema.Types.ObjectId, ref: 'Ingredient' },
    name: { type: String, required: true, trim: true },
    quantity: { type: Number },
    unit: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const IngredientGroupSchema = new Schema<IIngredientGroup>(
  {
    groupName: { type: String, default: 'Main Ingredients' },
    items: { type: [IngredientItemSchema], default: [] },
  },
  { _id: false }
);

const StepSchema = new Schema<IStep>(
  {
    stepNumber: { type: Number, required: true },
    instruction: { type: String, required: true },
    temperature: { type: String, default: '' },
    durationMinutes: { type: Number },
    tip: { type: String, default: '' },
  },
  { _id: false }
);

const VideoReferenceSchema = new Schema<IVideoReference>(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
    sourceName: { type: String, default: '' },
    platform: { type: String, enum: ['YouTube', 'Instagram', 'Other'], default: 'YouTube' },
  },
  { _id: false }
);

const RecipeSchema = new Schema<IRecipe>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    description: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    subcategory: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    prepTimeMinutes: { type: Number, default: 0 },
    cookTimeMinutes: { type: Number, default: 0 },
    totalTimeMinutes: { type: Number, default: 0 },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
    servings: { type: Number, default: 2 },
    cuisine: { type: String, default: 'Homemade', index: true },
    tags: { type: [String], default: [] },
    ingredientGroups: { type: [IngredientGroupSchema], default: [] },
    steps: { type: [StepSchema], default: [] },
    equipment: { type: [String], default: [] },
    videoReferences: { type: [VideoReferenceSchema], default: [] },
    storageInstructions: { type: String, default: '' },
    shelfLife: { type: String, default: '' },
    requiresRefrigeration: { type: Boolean, default: false },
    servingSuggestions: { type: String, default: '' },
    variations: { type: String, default: '' },
    personalNotes: { type: String, default: '' },
    isFavourite: { type: Boolean, default: false, index: true },
    isBookmarked: { type: Boolean, default: false, index: true },
    viewCount: { type: Number, default: 0 },
    lastViewedAt: { type: Date },
  },
  { timestamps: true }
);

RecipeSchema.index({
  title: 'text',
  description: 'text',
  cuisine: 'text',
  tags: 'text',
  'ingredientGroups.items.name': 'text',
});

export const Recipe = mongoose.model<IRecipe>('Recipe', RecipeSchema);
