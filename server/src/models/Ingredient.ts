import mongoose, { Schema, Document } from 'mongoose';

export interface IIngredient extends Document {
  name: string;
  defaultUnit: string;
  category: string;
  imageUrl: string;
  inStockQty?: number;
  createdAt: Date;
  updatedAt: Date;
}

const IngredientSchema = new Schema<IIngredient>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    defaultUnit: { type: String, default: 'grams' },
    category: { type: String, default: 'General' },
    imageUrl: { type: String, default: '' },
    inStockQty: { type: Number, default: 0 },
  },
  { timestamps: true }
);

IngredientSchema.index({ name: 'text', category: 'text' });

export const Ingredient = mongoose.model<IIngredient>('Ingredient', IngredientSchema);
