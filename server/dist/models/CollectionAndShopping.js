import mongoose, { Schema } from 'mongoose';
const CollectionSchema = new Schema({
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, default: '' },
    recipes: [{ type: Schema.Types.ObjectId, ref: 'Recipe' }],
}, { timestamps: true });
export const Collection = mongoose.model('Collection', CollectionSchema);
const ShoppingListItemSchema = new Schema({
    ingredient: { type: Schema.Types.ObjectId, ref: 'Ingredient' },
    name: { type: String, required: true, trim: true },
    quantity: { type: Number },
    unit: { type: String, default: '' },
    sourceRecipes: [{ type: Schema.Types.ObjectId, ref: 'Recipe' }],
    isPurchased: { type: Boolean, default: false },
}, { timestamps: true });
export const ShoppingListItem = mongoose.model('ShoppingListItem', ShoppingListItemSchema);
