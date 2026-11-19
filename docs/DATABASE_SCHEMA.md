# TalentGrid – Database Schema Documentation

This document specifies the MongoDB database schemas, indexes, and field validations for **TalentGrid**.

---

## 1. User Collection (`users`)

The `User` model represents all platform actors across the 4 supported roles: `student`, `business`, `university`, and `admin`.

### Schema Definition
```javascript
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
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/, 'Please enter a valid email address'],
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never returned in queries unless explicitly requested via .select('+password')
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
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);
```

### Security Measures & Lifecycle Hooks

1. **Pre-Save Password Hashing:**
   - Evaluates `this.isModified('password')`.
   - Generates salt using `bcrypt.genSalt(10)`.
   - Replaces plaintext password with bcrypt one-way cryptographic hash.
2. **Method: `matchPassword(enteredPassword)`:**
   - Asynchronously runs `bcrypt.compare(enteredPassword, this.password)`.
   - Returns boolean without exposing hash details.
3. **Serialization: `toJSON()`:**
   - Overrides standard Mongoose serialization.
   - Deletes `password` and `__v` before sending in JSON responses.
4. **Index Optimization:**
   - `email`: Unique index preventing duplicate registrations.
   - `role`: Secondary index for role-scoped queries and authorization checks.

---

## 2. Verification Request Collection (`verificationrequests`)

The `VerificationRequest` model manages academic credential verification workflows connecting students with their respective university verifiers.

### Schema Definition
```javascript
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
      required: [true, 'Target university reference is required'],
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
      enum: ['Pending', 'Approved', 'Rejected'],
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
```

### Constraints & Indexing Strategy
1. **Compound Index: `{ university: 1, status: 1 }`:**
   - Powers high-performance queue queries for authorized university verifiers reviewing pending student submissions for their specific institution account (`req.user._id`).
2. **Compound Index: `{ student: 1, status: 1 }`:**
   - Enforces fast duplicate check during submission to ensure a student cannot have multiple active `Pending` verification requests simultaneously.
3. **Stable Foreign Key Reference (`university: ObjectId`):**
   - Eliminates vulnerabilities to institutional name collisions, case variations, or renaming. Request ownership is permanently bound to the unique university account identifier.
4. **Institutional Boundary Enforcement:**
   - The reviewing university verifier must have `isAuthorized: true` and match `request.university.toString() === req.user._id.toString()`; cross-institutional processing is rejected at the middleware and controller layer with `403 Forbidden`.
