const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema(
  {
    engagement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Engagement',
      required: [true, 'Engagement reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Milestone title is required'],
      trim: true,
      minlength: [3, 'Milestone title must be at least 3 characters'],
      maxlength: [150, 'Milestone title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Milestone description cannot exceed 2000 characters'],
    },
    sequenceNumber: {
      type: Number,
      default: 1,
      min: [1, 'Sequence number must be at least 1'],
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: [true, 'Milestone due date is required'],
    },
    status: {
      type: String,
      enum: {
        values: ['Not Started', 'In Progress', 'Submitted', 'Approved', 'Revision Requested'],
        message: '{VALUE} is not a valid milestone status',
      },
      default: 'Not Started',
      index: true,
    },
    completionPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator reference is required'],
    },
    approvedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

milestoneSchema.index({ engagement: 1, sequenceNumber: 1 });
milestoneSchema.index({ engagement: 1, status: 1 });
milestoneSchema.index({ createdAt: -1 });

const Milestone = mongoose.model('Milestone', milestoneSchema);

module.exports = Milestone;
