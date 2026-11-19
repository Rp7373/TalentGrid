const mongoose = require('mongoose');

const engagementSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: [true, 'Application reference is required'],
      unique: true, // Guarantees 1 engagement per accepted application
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Business reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Engagement title is required'],
      trim: true,
      maxlength: [150, 'Engagement title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    expectedCompletionDate: {
      type: Date,
    },
    agreedBudget: {
      type: Number,
      required: [true, 'Agreed budget is required'],
      min: [0, 'Agreed budget cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ['Active', 'On Hold', 'Completed', 'Cancelled'],
        message: '{VALUE} is not a valid engagement status',
      },
      default: 'Active',
      index: true,
    },
    completionPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    completedAt: {
      type: Date,
    },
    cancelledAt: {
      type: Date,
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Performance compound indexes
engagementSchema.index({ student: 1, status: 1 });
engagementSchema.index({ business: 1, status: 1 });
engagementSchema.index({ project: 1 });
engagementSchema.index({ createdAt: -1 });

const Engagement = mongoose.model('Engagement', engagementSchema);

module.exports = Engagement;
