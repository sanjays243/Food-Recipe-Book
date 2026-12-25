import mongoose, { Schema, Document } from 'mongoose';

export interface ICollection extends Document {
  name: string;
  description: string;
  recipes: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const CollectionSchema = new Schema<ICollection>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, default: '' },
    recipes: [{ type: Schema.Types.ObjectId, ref: 'Recipe' }],
  },
  { timestamps: true }
);

export const Collection = mongoose.model<ICollection>('Collection', CollectionSchema);

export interface IShoppingListItem extends Document {
  ingredient?: mongoose.Types.ObjectId;
  name: string;
  quantity?: number;
  unit: string;
  sourceRecipes: mongoose.Types.ObjectId[];
  isPurchased: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ShoppingListItemSchema = new Schema<IShoppingListItem>(
  {
    ingredient: { type: Schema.Types.ObjectId, ref: 'Ingredient' },
    name: { type: String, required: true, trim: true },
    quantity: { type: Number },
    unit: { type: String, default: '' },
    sourceRecipes: [{ type: Schema.Types.ObjectId, ref: 'Recipe' }],
    isPurchased: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const ShoppingListItem = mongoose.model<IShoppingListItem>(
  'ShoppingListItem',
  ShoppingListItemSchema
);
