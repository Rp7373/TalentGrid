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
      university: { type: String, trim: true },
      registrationNumber: { type: String, trim: true },
      programme: { type: String, trim: true },
      isVerified: { type: Boolean, default: false },
    },
    businessProfile: {
      companyName: { type: String, trim: true },
      contactPerson: { type: String, trim: true },
      website: { type: String, trim: true },
      isVerified: { type: Boolean, default: false },
    },
    universityProfile: {
      institutionName: { type: String, trim: true },
      department: { type: String, trim: true },
      facultyName: { type: String, trim: true },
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
