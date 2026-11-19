const mongoose = require('mongoose');

const deliverableRevisionSchema = new mongoose.Schema(
  {
    version: {
      type: Number,
      required: true,
    },
    submissionUrl: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    feedback: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Submitted', 'Approved', 'Revision Requested'],
      default: 'Submitted',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: {
      type: Date,
    },
  },
  { _id: false }
);

const deliverableSchema = new mongoose.Schema(
  {
    engagement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Engagement',
      required: [true, 'Engagement reference is required'],
      index: true,
    },
    milestone: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Milestone',
      required: [true, 'Milestone reference is required'],
      index: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student submission reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Deliverable title is required'],
      trim: true,
      minlength: [3, 'Deliverable title must be at least 3 characters'],
      maxlength: [150, 'Deliverable title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [3000, 'Deliverable description cannot exceed 3000 characters'],
    },
    submissionUrl: {
      type: String,
      required: [true, 'Submission URL or repository link is required'],
      trim: true,
    },
    feedback: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Feedback cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['Submitted', 'Approved', 'Revision Requested'],
        message: '{VALUE} is not a valid deliverable status',
      },
      default: 'Submitted',
      index: true,
    },
    version: {
      type: Number,
      default: 1,
    },
    revisions: [deliverableRevisionSchema],
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

deliverableSchema.index({ engagement: 1, milestone: 1 });
deliverableSchema.index({ createdAt: -1 });

const Deliverable = mongoose.model('Deliverable', deliverableSchema);

module.exports = Deliverable;
