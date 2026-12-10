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


---

## 3. Project Collection (`projects`)

The `Project` model represents industry project listings, freelance engagements, and student project opportunities created by businesses.

### Schema Definition
```javascript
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
    publishedAt: { type: Date },
    closedAt: { type: Date },
    cancelledAt: { type: Date },
    cancellationReason: { type: String, trim: true, default: '' },
    applicantsCount: { type: Number, default: 0, min: 0 },
    // Platform Moderation (Phase 7)
    moderationStatus: {
      type: String,
      enum: ['Pending Review', 'Approved', 'Rejected', 'Removed'],
      default: 'Approved',
      index: true,
    },
    moderationReason: { type: String, trim: true, default: '' },
    moderatedAt: { type: Date },
    moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
  }
);
```

### Constraints & Indexing Strategy

1. **Marketplace Moderation Compound Index: `{ moderationStatus: 1, status: 1 }`:**
   - Excludes `Rejected` and `Removed` listings from public marketplace exploration queries.
2. **Marketplace Browsing Compound Index: `{ status: 1, applicationDeadline: 1, createdAt: -1 }`:**
   - Powers the public marketplace query engine, ensuring sub-10ms performance when filtering for active, non-expired projects sorted by creation date.
3. **Business Ownership Compound Index: `{ owner: 1, status: 1, createdAt: -1 }`:**
   - Powers the Business "My Projects" dashboard, facilitating rapid filtering by ownership and status tab (`Draft`, `Open`, `Closed`).
3. **Compound Facet Indexes:**
   - `{ category: 1, status: 1 }`: Fast category counts and category-specific marketplace browsing.
   - `{ skills: 1, status: 1 }`: Accelerated matching for skills-based recommendation engine.
   - `{ workMode: 1, status: 1 }` and `{ experienceLevel: 1, status: 1 }`: Fast facet filtering.
4. **Full-Text Search Index (`project_text_search`):**
   - Compound weighted text index across `title` (weight 5), `skills` (weight 3), `summary` (weight 2), and `description` (weight 1) supporting keyword queries and relevance scoring.
5. **Cross-Field Budget Validation:**
   - Schema-level and validator-level validation enforcing `maxBudget >= minBudget` and preventing negative monetary values.
6. **Application Deadline Gating:**
   - Validates that `applicationDeadline` is a valid date set in the future upon creation and publication, preventing expired listings from entering the active marketplace.


---

## 4. Application Collection (`applications`)

The `Application` model represents student proposals submitted to open marketplace projects.

### Schema Definition
```javascript
const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
      index: true,
    },
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Business reference is required'],
      index: true,
    },
    coverLetter: {
      type: String,
      required: [true, 'Cover letter is required'],
      trim: true,
      minlength: [20, 'Cover letter must be at least 20 characters'],
      maxlength: [3000, 'Cover letter cannot exceed 3000 characters'],
    },
    proposedBudget: {
      type: Number,
      required: [true, 'Proposed budget is required'],
      min: [0, 'Proposed budget cannot be negative'],
    },
    estimatedDuration: {
      type: String,
      required: [true, 'Estimated completion duration is required'],
      trim: true,
      minlength: [2, 'Duration must be specified'],
      maxlength: [100, 'Duration cannot exceed 100 characters'],
    },
    relevantLinks: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Relevant links cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn'],
      default: 'Pending',
      index: true,
    },
    reviewNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Review notes cannot exceed 2000 characters'],
    },
    decisionReason: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Decision reason cannot exceed 1000 characters'],
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: { type: Date },
    decidedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);
```

### Constraints & Indexing Strategy

1. **Student Applications Compound Index: `{ student: 1, status: 1 }`:**
   - Powers the student "My Applications" dashboard, facilitating rapid filtering by submission status and user ID.
2. **Project Applicants Compound Index: `{ project: 1, status: 1 }`:**
   - Powers the business candidate review queue and openings capacity checks (`acceptedCount < openings`).
3. **Business Overview Compound Index: `{ business: 1, status: 1 }`:**
   - Powers business proposals overview across all authored projects (`/api/applications/business`).
4. **Duplicate Prevention Compound Index: `{ student: 1, project: 1 }`:**
   - Enables fast lookup to enforce the platform rule that a student cannot submit multiple active (`Pending`, `Shortlisted`, `Accepted`) applications to the same project.
5. **Private Review Notes Concealment:**
   - `reviewNotes` is populated exclusively for the business project owner; it is deleted or excluded (`.select('-reviewNotes')`) in student responses to safeguard internal hiring deliberation.
6. **Project Opening Limits & Capacity Protection:**
   - When an application transitions to `Accepted`, the system counts existing accepted applications for `project`. If `acceptedCount >= project.openings`, further acceptances are rejected with `400 Bad Request`.


---

## 5. Engagement Collection (`engagements`)

The `Engagement` model represents active collaboration contracts initialized when a business accepts a student's project application.

### Schema Definition
```javascript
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
      enum: ['Active', 'On Hold', 'Completed', 'Cancelled'],
      default: 'Active',
      index: true,
    },
    completionPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    completedAt: { type: Date },
    cancelledAt: { type: Date },
    cancellationReason: { type: String, trim: true, default: '' },
  },
  {
    timestamps: true,
  }
);
```

### Constraints & Indexes
- **Unique Application Constraint:** `application: { unique: true }` guarantees idempotency. Retrying an acceptance call cannot create duplicate engagement workspaces.
- **Compound Performance Indexes:**
  - `{ student: 1, status: 1 }`: Fast retrieval of active engagements in the student dashboard.
  - `{ business: 1, status: 1 }`: Rapid querying of business client workspaces.
  - `{ project: 1 }`: Linking original marketplace listings with workspaces.

---

## 6. Milestone Collection (`milestones`)

Structured delivery phases created by the business client.

### Schema Definition
```javascript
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
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    sequenceNumber: {
      type: Number,
      required: [true, 'Sequence number is required'],
      min: [1, 'Sequence number must be at least 1'],
    },
    startDate: { type: Date },
    dueDate: {
      type: Date,
      required: [true, 'Milestone due date is required'],
    },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Submitted', 'Approved', 'Revision Requested'],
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
    approvedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);
```

### Constraints & Indexes
- **Compound Sequence Index:** `{ engagement: 1, sequenceNumber: 1 }` guarantees orderly sequential retrieval.
- **Status Filter Index:** `{ engagement: 1, status: 1 }` enables fast checks for pending/unapproved milestones.

---

## 7. Task Collection (`tasks`)

Actionable sprint tasks created by the client and executed by the student contractor.

### Schema Definition
```javascript
const taskSchema = new mongoose.Schema(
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
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [2, 'Task title must be at least 2 characters'],
      maxlength: [150, 'Task title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator reference is required'],
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Todo', 'In Progress', 'In Review', 'Completed'],
      default: 'Todo',
      index: true,
    },
    dueDate: { type: Date },
    completedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);
```

### Kanban Query Optimization
- `{ engagement: 1, status: 1 }`: Powers real-time grouping across the 4 kanban board columns.

---

## 8. Deliverable Collection (`deliverables`)

Submitted milestone assets with complete revision tracking.

### Schema Definition
```javascript
const deliverableRevisionSchema = new mongoose.Schema(
  {
    version: { type: Number, required: true },
    submissionUrl: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    feedback: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Submitted', 'Approved', 'Revision Requested'],
      default: 'Submitted',
    },
    submittedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date },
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
      required: [true, 'Submitter reference is required'],
    },
    title: {
      type: String,
      required: [true, 'Deliverable title is required'],
      trim: true,
      minlength: [3, 'Deliverable title must be at least 3 characters'],
      maxlength: [150, 'Deliverable title cannot exceed 150 characters'],
    },
    description: { type: String, trim: true, default: '' },
    submissionUrl: { type: String, required: true, trim: true },
    feedback: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Submitted', 'Approved', 'Revision Requested'],
      default: 'Submitted',
      index: true,
    },
    version: { type: Number, default: 1 },
    revisions: [deliverableRevisionSchema],
    submittedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);
```

### Versioning Mechanism
- Instead of overwriting previous records, when a student submits a revision, the current `submissionUrl`, `description`, `feedback`, and review timestamps are pushed into `revisions`.
- `version` is incremented, and status resets to `Submitted`.

---

## 9. Notification Collection (`notifications`)

Persistent in-app notification center for collaboration lifecycle events.

### Schema Definition
```javascript
const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipient reference is required'],
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    engagement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Engagement',
      index: true,
    },
    type: {
      type: String,
      required: [true, 'Notification type is required'],
      enum: [
        'Milestone Created',
        'Milestone Updated',
        'Milestone Approved',
        'Task Assigned',
        'Task Status Changed',
        'Deliverable Submitted',
        'Deliverable Approved',
        'Deliverable Revision Requested',
        'Engagement Completed',
        'Application Accepted',
      ],
      index: true,
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    relatedEntityType: {
      type: String,
      enum: ['Engagement', 'Milestone', 'Task', 'Deliverable', 'Application', 'Project', 'User'],
    },
    relatedEntityId: { type: mongoose.Schema.Types.ObjectId },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date },
  },
  {
    timestamps: true,
  }
);
```

### Unread Count & Query Index
- `{ recipient: 1, isRead: 1, createdAt: -1 }`: Optimizes real-time unread badge counts and chronological notification feed rendering.

---

## 10. Audit Log Collection (`auditlogs`)

The `AuditLog` model represents an append-only, immutable administrative security journal recording user suspensions, reactivations, project listing quality moderations, and institutional verifier credential authorizations.

### Schema Definition
```javascript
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
    timestamps: false,
  }
);
```

### Indexing & Query Strategy
1. **Reverse Chronological Compound Index: `{ createdAt: -1 }`:**
   - Powers the real-time administrator activity stream on `/admin/dashboard` and the default sort for the paginated audit console (`/admin/audit-logs`).
2. **Action-Filtered Compound Index: `{ action: 1, createdAt: -1 }`:**
   - Accelerates security incident investigations when auditing specific operational events (e.g. `USER_SUSPENDED` or `UNIVERSITY_AUTHORIZATION_REVOKED`).
3. **Target Entity Compound Index: `{ targetType: 1, targetId: 1, createdAt: -1 }`:**
   - Enables instant lookup of the complete administrative audit trail for a specific user profile or project listing modal.

---

## 11. RefreshToken Collection (`refreshtokens`)

The `RefreshToken` model stores hashed, revocable 7-day refresh tokens bound to session families for rotation and reuse detection. Plaintext refresh tokens are never persisted.

### Schema Definition
```javascript
const refreshTokenSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true }, // SHA-256 hex digest
    familyId: { type: String, required: true, index: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null, index: true },
    revokedReason: { type: String, trim: true, default: '' },
    replacedByTokenHash: { type: String, default: null },
    ipAddress: { type: String, trim: true, default: '' },
    userAgent: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);
```

### Indexing Strategy
1. **TTL Expiration Index (`{ expiresAt: 1 }, { expireAfterSeconds: 0 }`):** Automatically deletes expired token documents in MongoDB.
2. **Active User Sessions Index (`{ user: 1, revokedAt: 1 }`):** Accelerates user-wide session revocation when an account is suspended.
3. **Token Family Index (`{ familyId: 1, revokedAt: 1 }`):** Accelerates full-family revocation upon refresh-token reuse detection.
