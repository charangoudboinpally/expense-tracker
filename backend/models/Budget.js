const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  month: {
    type: String, // Format: YYYY-MM
    required: true,
  },
  limits: {
    type: Map,
    of: Number, // Category name -> Limit amount
    default: {},
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound index to ensure one budget per user per month
BudgetSchema.index({ userId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Budget', BudgetSchema);
