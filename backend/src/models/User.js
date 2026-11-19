const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
        'Please enter a valid email address',
      ],
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never return password hash in queries unless explicitly requested
    },
    role: {
      type: String,
      enum: {
        values: ['student', 'business', 'university', 'admin'],
        message: '{VALUE} is not a valid user role',
      },
      default: 'student',
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'pending', 'suspended'],
      default: 'active',
      index: true,
    },
    suspensionReason: {
      type: String,
      trim: true,
      default: '',
    },
    suspendedAt: {
      type: Date,
    },
    suspendedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reactivatedAt: {
      type: Date,
    },
    reactivatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    // Role-specific subdocuments
    studentProfile: {
      university: { type: String, trim: true, default: '' },
      registrationNumber: { type: String, trim: true, default: '' },
      department: { type: String, trim: true, default: '' },
      programme: { type: String, trim: true, default: '' },
      admissionYear: { type: Number },
      graduationYear: { type: Number },
      skills: [{ type: String, trim: true }],
      bio: { type: String, trim: true, maxlength: 1000, default: '' },
      profilePhoto: { type: String, trim: true, default: '' },
      githubUrl: { type: String, trim: true, default: '' },
      portfolioUrl: { type: String, trim: true, default: '' },
      linkedinUrl: { type: String, trim: true, default: '' },
      isVerified: { type: Boolean, default: false },
      verificationStatus: {
        type: String,
        enum: ['Not Submitted', 'Pending', 'Approved', 'Rejected'],
        default: 'Not Submitted',
      },
      verificationRejectionReason: { type: String, trim: true, default: '' },
      verifiedAt: { type: Date },
      verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    businessProfile: {
      companyName: { type: String, trim: true, default: '' },
      contactPerson: { type: String, trim: true, default: '' },
      industry: { type: String, trim: true, default: '' },
      companySize: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, maxlength: 2000, default: '' },
      location: { type: String, trim: true, default: '' },
      logoUrl: { type: String, trim: true, default: '' },
      isVerified: { type: Boolean, default: false },
    },
    universityProfile: {
      institutionName: { type: String, trim: true, default: '' },
      institutionCode: { type: String, trim: true, default: '' },
      institutionType: { type: String, trim: true, default: '' },
      department: { type: String, trim: true, default: '' },
      facultyName: { type: String, trim: true, default: '' },
      contactPerson: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
      location: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, maxlength: 2000, default: '' },
      isAuthorized: { type: Boolean, default: false },
      authorizedAt: { type: Date },
      authorizedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      revokedAt: { type: Date },
      revokedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Pre-save hook: Hash password before saving if it has been modified.
 */
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Compare entered password with hashed password.
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * Clean serialization: Ensure sensitive properties are removed from JSON representations.
 */
userSchema.methods.toJSON = function () {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.__v;
  return userObject;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
