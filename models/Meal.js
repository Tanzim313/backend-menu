import mongoose from 'mongoose';

// Sub-schema for each meal item
const mealItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  mealRate: { type: Number, default: 0 },
  items: [{ type: String, trim: true }], // e.g. ['Rice', 'Dal', 'Chicken Curry']
  isAvailable: { type: Boolean, default: true },
});

// Main Meal schema - one document per date
const mealSchema = new mongoose.Schema(
  {
    date: {
      type: String, // Format: 'YYYY-MM-DD'
      required: [true, 'Date is required'],
      unique: true,
      index: true,
    },
    breakfast: {
      type: mealItemSchema,
      default: () => ({ name: 'Breakfast', items: [], isAvailable: true }),
    },
    lunch: {
      type: mealItemSchema,
      default: () => ({ name: 'Lunch', items: [], isAvailable: true }),
    },
    dinner: {
      type: mealItemSchema,
      default: () => ({ name: 'Dinner', items: [], isAvailable: true }),
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// History sub-schema for tracking changes
const mealHistorySchema = new mongoose.Schema(
  {
    mealDate: {
      type: String, // 'YYYY-MM-DD'
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: ['created', 'updated', 'deleted'],
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    snapshot: {
      type: mongoose.Schema.Types.Mixed, // Full meal data at time of change
    },
    changeNote: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: false,
  }
);

export const Meal = mongoose.model('Meal', mealSchema);
export const MealHistory = mongoose.model('MealHistory', mealHistorySchema);
