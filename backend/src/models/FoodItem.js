const mongoose = require('mongoose');

const FOOD_CATEGORIES = [
  'Starters',
  'Main Course',
  'Biryani',
  'Desserts',
  'Beverages',
];

const foodItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Food item name is required'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be at least 1'],
    },
    image: {
      type: String,
      required: [true, 'Food image is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: FOOD_CATEGORIES,
        message: 'Category must be one of Starters, Main Course, Biryani, Desserts, or Beverages',
      },
    },
    isVegetarian: {
      type: Boolean,
      default: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Restaurant reference is required'],
    },
  },
  {
    timestamps: true,
  }
);

foodItemSchema.index({ restaurantId: 1, category: 1 });
foodItemSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('FoodItem', foodItemSchema);
module.exports.FOOD_CATEGORIES = FOOD_CATEGORIES;
