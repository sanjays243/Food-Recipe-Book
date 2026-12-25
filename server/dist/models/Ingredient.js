import mongoose, { Schema } from 'mongoose';
const IngredientSchema = new Schema({
    name: { type: String, required: true, trim: true, unique: true },
    defaultUnit: { type: String, default: 'grams' },
    category: { type: String, default: 'General' },
    imageUrl: { type: String, default: '' },
    inStockQty: { type: Number, default: 0 },
}, { timestamps: true });
IngredientSchema.index({ name: 'text', category: 'text' });
export const Ingredient = mongoose.model('Ingredient', IngredientSchema);
