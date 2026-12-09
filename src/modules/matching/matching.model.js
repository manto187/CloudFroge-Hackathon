const mongoose = require('mongoose');

const matchDecisionSchema = new mongoose.Schema(
  {
    lostReportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      required: true,
    },
    foundReportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      required: true,
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    decision: {
      type: String,
      enum: ['accepted', 'rejected', 'pending'],
      default: 'pending',
    },
    decisionMadeAt: Date,
  },
  { timestamps: true }
);

// Composite index to prevent duplicate decisions
matchDecisionSchema.index({ lostReportId: 1, foundReportId: 1 }, { unique: true });
matchDecisionSchema.index({ lostReportId: 1 });
matchDecisionSchema.index({ foundReportId: 1 });

module.exports = mongoose.model('MatchDecision', matchDecisionSchema);
