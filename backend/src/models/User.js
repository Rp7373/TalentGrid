const mongoose = require('mongoose');
const { isBcryptHash, hashPassword, comparePassword } = require('../utils/password');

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
    toObject: {
      transform: (_doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const MIN_PASSWORD_LENGTH = 6;

const createPasswordLengthError = () => {
  const error = new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  error.statusCode = 400;
  return error;
};

/**
 * Pre-save hook: Hash password before saving if it has been modified.
 * Guards against double-hashing if the value is already a valid bcrypt hash.
 */
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  if (isBcryptHash(this.password)) {
    return next();
  }

  try {
    this.password = await hashPassword(this.password);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Pre-update hook: Hash password if modified through query-level updates
 * (findOneAndUpdate, updateOne, updateMany), preventing plaintext writes.
 */
async function hashPasswordInQueryUpdate(next) {
  const update = this.getUpdate();
  if (!update || typeof update !== 'object') {
    return next();
  }

  try {
    if (typeof update.password === 'string') {
      if (!isBcryptHash(update.password)) {
        if (update.password.length < MIN_PASSWORD_LENGTH) {
          return next(createPasswordLengthError());
        }
        update.password = await hashPassword(update.password);
      }
    }

    if (update.$set && typeof update.$set === 'object' && typeof update.$set.password === 'string') {
      if (!isBcryptHash(update.$set.password)) {
        if (update.$set.password.length < MIN_PASSWORD_LENGTH) {
          return next(createPasswordLengthError());
        }
        update.$set.password = await hashPassword(update.$set.password);
      }
    }

    next();
  } catch (error) {
    next(error);
  }
}

userSchema.pre('findOneAndUpdate', hashPasswordInQueryUpdate);
userSchema.pre('updateOne', hashPasswordInQueryUpdate);
userSchema.pre('updateMany', hashPasswordInQueryUpdate);

/**
 * Pre-insertMany hook: Ensure bulk-inserted user documents hash plaintext passwords.
 */
userSchema.pre('insertMany', async function (next, docs) {
  if (!Array.isArray(docs) || docs.length === 0) {
    return next();
  }

  try {
    for (const doc of docs) {
      if (doc && typeof doc.password === 'string' && !isBcryptHash(doc.password)) {
        if (doc.password.length < MIN_PASSWORD_LENGTH) {
          return next(createPasswordLengthError());
        }
        doc.password = await hashPassword(doc.password);
      }
    }
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Compare entered password with hashed password.
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return comparePassword(enteredPassword, this.password);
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
