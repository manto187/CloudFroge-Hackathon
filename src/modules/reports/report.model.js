const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['LOST', 'FOUND'],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    color: {
      type: String,
      trim: true,
    },
    brand: {
      type: String,
      trim: true,
    },
    keywords: {
      type: [String],
      default: [],
    },
    occurredAt: {
      type: Date,
      required: true,
    },
    imageUrl: String,
  },
  { timestamps: true }
);

// Indexes for common report searches
reportSchema.index({ type: 1 });
reportSchema.index({ category: 1 });
reportSchema.index({ occurredAt: -1 });
reportSchema.index({ keywords: 1 });
reportSchema.index({ type: 1, category: 1 });

module.exports = mongoose.model('Report', reportSchema);
