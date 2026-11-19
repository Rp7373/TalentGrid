const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      minlength: [3, 'Project title must be at least 3 characters'],
      maxlength: [120, 'Project title cannot exceed 120 characters'],
    },
    summary: {
      type: String,
      required: [true, 'Project short summary is required'],
      trim: true,
      minlength: [10, 'Summary must be at least 10 characters'],
      maxlength: [300, 'Summary cannot exceed 300 characters'],
    },
    description: {
      type: String,
      required: [true, 'Detailed project description is required'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Project category is required'],
      trim: true,
      enum: [
        'Web Development',
        'Mobile Development',
        'AI & Machine Learning',
        'Data Science & Analytics',
        'UI/UX Design',
        'Cloud & DevOps',
        'Cybersecurity',
        'Quality Assurance',
        'Technical Writing',
        'Other',
      ],
      default: 'Web Development',
    },
    skills: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      validate: {
        validator: function (skills) {
          // If status is Open, at least one skill is required
          if (this.status === 'Open' && (!skills || skills.length === 0)) {
            return false;
          }
          return true;
        },
        message: 'At least one required skill must be specified for published projects',
      },
      default: [],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Project owner reference is required'],
      index: true,
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
    },
    budgetType: {
      type: String,
      enum: ['Fixed', 'Hourly', 'Range'],
      default: 'Fixed',
    },
    minBudget: {
      type: Number,
      required: [true, 'Minimum budget amount is required'],
      min: [0, 'Minimum budget cannot be negative'],
    },
    maxBudget: {
      type: Number,
      required: [true, 'Maximum budget amount is required'],
      min: [0, 'Maximum budget cannot be negative'],
      validate: {
        validator: function (val) {
          if (this.minBudget !== undefined && val !== undefined) {
            return val >= this.minBudget;
          }
          return true;
        },
        message: 'Maximum budget must be greater than or equal to minimum budget',
      },
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
      trim: true,
    },
    duration: {
      type: String,
      required: [true, 'Project duration is required'],
      trim: true,
      default: '1-3 Months',
    },
    startDate: {
      type: Date,
    },
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
      index: true,
    },
    openings: {
      type: Number,
      default: 1,
      min: [1, 'Number of openings must be at least 1'],
    },
    workMode: {
      type: String,
      enum: ['Remote', 'On-site', 'Hybrid'],
      default: 'Remote',
      required: [true, 'Work mode is required'],
    },
    location: {
      type: String,
      trim: true,
      default: 'Remote',
    },
    experienceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Expert', 'All Levels'],
      default: 'All Levels',
    },
    deliverables: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      default: [],
    },
    requirements: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Additional requirements cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: ['Draft', 'Open', 'In Progress', 'Completed', 'Cancelled', 'Closed'],
      default: 'Draft',
      index: true,
    },
    publishedAt: {
      type: Date,
    },
    closedAt: {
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
    applicantsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Platform Moderation (Phase 7)
    moderationStatus: {
      type: String,
      enum: ['Pending Review', 'Approved', 'Rejected', 'Removed'],
      default: 'Approved',
      index: true,
    },
    moderationReason: {
      type: String,
      trim: true,
      default: '',
    },
    moderatedAt: {
      type: Date,
    },
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for optimal performance
projectSchema.index({ moderationStatus: 1, status: 1 });
projectSchema.index({ status: 1, applicationDeadline: 1, createdAt: -1 });
projectSchema.index({ owner: 1, status: 1, createdAt: -1 });
projectSchema.index({ category: 1, status: 1 });
projectSchema.index({ skills: 1, status: 1 });
projectSchema.index({ workMode: 1, status: 1 });
projectSchema.index({ experienceLevel: 1, status: 1 });

// Full-text search index
projectSchema.index(
  {
    title: 'text',
    summary: 'text',
    description: 'text',
    skills: 'text',
  },
  {
    weights: {
      title: 5,
      skills: 3,
      summary: 2,
      description: 1,
    },
    name: 'project_text_search',
  }
);

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;
