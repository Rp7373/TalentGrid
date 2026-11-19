const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
      index: true,
    },
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Business reference is required'],
      index: true,
    },
    coverLetter: {
      type: String,
      required: [true, 'Cover letter is required'],
      trim: true,
      minlength: [20, 'Cover letter must be at least 20 characters'],
      maxlength: [3000, 'Cover letter cannot exceed 3000 characters'],
    },
    proposedBudget: {
      type: Number,
      required: [true, 'Proposed budget is required'],
      min: [0, 'Proposed budget cannot be negative'],
    },
    estimatedDuration: {
      type: String,
      required: [true, 'Estimated completion duration is required'],
      trim: true,
      minlength: [2, 'Duration must be specified'],
      maxlength: [100, 'Duration cannot exceed 100 characters'],
    },
    relevantLinks: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Relevant links cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn'],
        message: '{VALUE} is not a valid application status',
      },
      default: 'Pending',
      index: true,
    },
    reviewNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Review notes cannot exceed 2000 characters'],
    },
    decisionReason: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Decision reason cannot exceed 1000 characters'],
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: {
      type: Date,
    },
    decidedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Performance compound indexes
applicationSchema.index({ student: 1, status: 1 });
applicationSchema.index({ project: 1, status: 1 });
applicationSchema.index({ business: 1, status: 1 });
applicationSchema.index({ student: 1, project: 1 });
applicationSchema.index({ createdAt: -1 });

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;
