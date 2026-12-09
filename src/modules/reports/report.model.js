const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: String,
    category: String,
    status: {
      type: String,
      enum: ['lost', 'found', 'resolved'],
      default: 'lost',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
