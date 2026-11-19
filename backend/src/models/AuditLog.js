const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Audit log actor reference is required'],
      index: true,
    },
    action: {
      type: String,
      required: [true, 'Audit log action is required'],
      enum: [
        'USER_SUSPENDED',
        'USER_REACTIVATED',
        'PROJECT_APPROVED',
        'PROJECT_REJECTED',
        'PROJECT_REMOVED',
        'PROJECT_RESTORED',
        'UNIVERSITY_AUTHORIZED',
        'UNIVERSITY_AUTHORIZATION_REVOKED',
      ],
      index: true,
    },
    targetType: {
      type: String,
      required: [true, 'Target type is required'],
      enum: ['User', 'Project'],
      index: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Target ID is required'],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Audit log description is required'],
      trim: true,
    },
    reason: {
      type: String,
      trim: true,
      default: '',
    },
    previousValue: {
      type: mongoose.Schema.Types.Mixed,
    },
    newValue: {
      type: mongoose.Schema.Types.Mixed,
    },
    ipAddress: {
      type: String,
      trim: true,
      default: '',
    },
    userAgent: {
      type: String,
      trim: true,
      default: '',
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false, // Using explicit createdAt field
  }
);

// Compound indexes for optimal audit log queries
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;
