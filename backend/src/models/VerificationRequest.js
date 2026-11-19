const mongoose = require('mongoose');

const verificationRequestSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    studentEmail: {
      type: String,
      required: [true, 'Student email is required'],
      trim: true,
      lowercase: true,
    },
    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'University reference is required'],
      index: true,
    },
    institutionName: {
      type: String,
      required: [true, 'Institution name is required'],
      trim: true,
    },
    registrationNumber: {
      type: String,
      required: [true, 'Registration or enrollment number is required'],
      trim: true,
    },
    programme: {
      type: String,
      required: [true, 'Degree / Programme is required'],
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Academic department is required'],
      trim: true,
    },
    admissionYear: {
      type: Number,
      required: [true, 'Admission year is required'],
    },
    graduationYear: {
      type: Number,
      required: [true, 'Graduation year is required'],
    },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'Approved', 'Rejected'],
        message: '{VALUE} is not a valid verification status',
      },
      default: 'Pending',
      index: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedByName: {
      type: String,
      trim: true,
      default: '',
    },
    reviewedAt: {
      type: Date,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to help query requests by stable university ObjectId and status efficiently
verificationRequestSchema.index({ university: 1, status: 1 });
verificationRequestSchema.index({ student: 1, status: 1 });

const VerificationRequest = mongoose.model(
  'VerificationRequest',
  verificationRequestSchema
);

module.exports = VerificationRequest;
