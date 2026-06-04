const mongoose = require('mongoose');

const customizationOptionSchema = new mongoose.Schema({
  label: { type: String, required: true },
  price: { type: Number, default: 0 },
  isDefault: { type: Boolean, default: false },
});

const customizationGroupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['topping', 'sauce', 'size', 'cheese', 'extra', 'crust'], default: 'topping' },
  required: { type: Boolean, default: false },
  maxSelections: { type: Number, default: 3 },
  options: [customizationOptionSchema],
});

const menuItemSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    name: { type: String, required: [true, 'Item name is required'], trim: true, maxlength: 120 },
    description: { type: String, maxlength: 600, default: '' },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    image: { type: String, default: '' },
    imagePublicId: { type: String, default: '' },
    model3D: { type: String, default: '' },
    model3DPublicId: { type: String, default: '' },
    has3DModel: { type: Boolean, default: false },
    ingredients: [{ type: String }],
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    allergens: [{ type: String }],
    dietaryTags: [{
      type: String,
      enum: ['vegan', 'vegetarian', 'halal', 'gluten-free', 'dairy-free', 'nut-free', 'keto', 'paleo', 'low-calorie'],
    }],
    customizationGroups: [customizationGroupSchema],
    preparationTime: { type: Number, default: 15 },
    isAvailable: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isSpicy: { type: Boolean, default: false },
    spiceLevel: { type: Number, min: 0, max: 3, default: 0 },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    arViewCount: { type: Number, default: 0 },
    orderCount: { type: Number, default: 0 },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

menuItemSchema.index({ restaurant: 1, category: 1 });
menuItemSchema.index({ dietaryTags: 1 });

module.exports = mongoose.model('MenuItem', menuItemSchema);
