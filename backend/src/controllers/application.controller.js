const mongoose = require('mongoose');
const { Application, Project, User, Engagement, Notification } = require('../models');

/**
 * @desc    Submit a new application for an open project
 * @route   POST /api/applications
 * @access  Private (student only)
 */
const submitApplication = async (req, res, next) => {
  try {
    const { projectId, coverLetter, proposedBudget, estimatedDuration, relevantLinks } = req.body;

    // 1. Check if project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // 2. Check if project status is Open
    if (project.status !== 'Open') {
      return res.status(400).json({
        success: false,
        message: `Cannot apply: Project is not accepting applications (status is ${project.status}).`,
      });
    }

    // 3. Check application deadline
    if (new Date(project.applicationDeadline) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot apply: The application deadline for this project has passed.',
      });
    }

    // 4. Check student is not the owner
    if (project.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot apply to your own project.',
      });
    }

    // 5. Prevent duplicate active applications
    const activeExisting = await Application.findOne({
      student: req.user._id,
      project: project._id,
      status: { $in: ['Pending', 'Shortlisted', 'Accepted'] },
    });

    if (activeExisting) {
      return res.status(409).json({
        success: false,
        message: 'You already have an active application submitted for this project.',
        applicationId: activeExisting._id,
      });
    }

    // 6. Create application
    const application = await Application.create({
      student: req.user._id,
      project: project._id,
      business: project.owner,
      coverLetter,
      proposedBudget: Number(proposedBudget),
      estimatedDuration,
      relevantLinks: relevantLinks || '',
      status: 'Pending',
      submittedAt: new Date(),
    });

    // 7. Increment project applicant counter
    await Project.findByIdAndUpdate(project._id, { $inc: { applicantsCount: 1 } });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully to ' + (project.companyName || 'project'),
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get student's submitted applications with status breakdown
 * @route   GET /api/applications/my-applications
 * @access  Private (student only)
 */
const getMyApplications = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const { status, page = 1, limit = 10 } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    // Aggregate counts for student
    const [total, pending, shortlisted, accepted, rejected, withdrawn] = await Promise.all([
      Application.countDocuments({ student: studentId }),
      Application.countDocuments({ student: studentId, status: 'Pending' }),
      Application.countDocuments({ student: studentId, status: 'Shortlisted' }),
      Application.countDocuments({ student: studentId, status: 'Accepted' }),
      Application.countDocuments({ student: studentId, status: 'Rejected' }),
      Application.countDocuments({ student: studentId, status: 'Withdrawn' }),
    ]);

    const filter = { student: studentId };
    if (status && ['Pending', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn'].includes(status)) {
      filter.status = status;
    }

    const totalFiltered = await Application.countDocuments(filter);

    const applications = await Application.find(filter)
      .select('-reviewNotes') // Never expose private business review notes to students
      .populate({
        path: 'project',
        select: 'title summary category budgetType minBudget maxBudget currency duration workMode location openings status applicationDeadline companyName',
      })
      .populate({
        path: 'business',
        select: 'name email businessProfile.companyName businessProfile.industry businessProfile.location',
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      counts: {
        total,
        pending,
        shortlisted,
        accepted,
        rejected,
        withdrawn,
      },
      count: applications.length,
      total: totalFiltered,
      page: pageNum,
      totalPages: Math.ceil(totalFiltered / limitNum) || 1,
      hasPrev: pageNum > 1,
      hasNext: pageNum * limitNum < totalFiltered,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed application by ID (accessible by applicant student or project business owner)
 * @route   GET /api/applications/:id
 * @access  Private (student or business)
 */
const getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID format',
      });
    }

    const application = await Application.findById(id)
      .populate({
        path: 'project',
        select: 'title summary description category budgetType minBudget maxBudget currency duration workMode location openings status applicationDeadline companyName owner',
      })
      .populate({
        path: 'student',
        select: 'name email studentProfile',
      })
      .populate({
        path: 'business',
        select: 'name email businessProfile',
      });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    const isApplicant = application.student && application.student._id.toString() === req.user._id.toString();
    const isOwner = application.business && application.business._id.toString() === req.user._id.toString();

    if (!isApplicant && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to view this application.',
      });
    }

    // Convert to plain object to manipulate fields safely
    const result = application.toObject();

    // Conceal review notes from the applicant
    if (isApplicant && !isOwner) {
      delete result.reviewNotes;
    }

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Withdraw submitted application (student only, pending/shortlisted only)
 * @route   PATCH /api/applications/:id/withdraw
 * @access  Private (student only)
 */
const withdrawApplication = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID format',
      });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Verify ownership
    if (application.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only withdraw your own applications.',
      });
    }

    // Check status eligibility
    if (application.status === 'Accepted' || application.status === 'Rejected') {
      return res.status(400).json({
        success: false,
        message: `Cannot withdraw an application that has already been ${application.status.toLowerCase()}.`,
      });
    }

    if (application.status === 'Withdrawn') {
      return res.status(400).json({
        success: false,
        message: 'This application is already withdrawn.',
      });
    }

    application.status = 'Withdrawn';
    await application.save();

    // Decrement applicants count on project if greater than 0
    await Project.findByIdAndUpdate(application.project, {
      $inc: { applicantsCount: -1 },
    });

    res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications received across all projects owned by the business
 * @route   GET /api/applications/business
 * @access  Private (business only)
 */
const getBusinessApplications = async (req, res, next) => {
  try {
    const businessId = req.user._id;
    const { projectId, status, page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    // Counts across all projects for this business
    const [total, pending, shortlisted, accepted, rejected] = await Promise.all([
      Application.countDocuments({ business: businessId }),
      Application.countDocuments({ business: businessId, status: 'Pending' }),
      Application.countDocuments({ business: businessId, status: 'Shortlisted' }),
      Application.countDocuments({ business: businessId, status: 'Accepted' }),
      Application.countDocuments({ business: businessId, status: 'Rejected' }),
    ]);

    const filter = { business: businessId };
    if (projectId && mongoose.Types.ObjectId.isValid(projectId)) {
      filter.project = projectId;
    }
    if (status && ['Pending', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn'].includes(status)) {
      filter.status = status;
    }

    const totalFiltered = await Application.countDocuments(filter);

    const applications = await Application.find(filter)
      .populate({
        path: 'student',
        select: 'name email studentProfile',
      })
      .populate({
        path: 'project',
        select: 'title category openings status applicationDeadline budgetType minBudget maxBudget',
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      counts: {
        total,
        pending,
        shortlisted,
        accepted,
        rejected,
      },
      count: applications.length,
      total: totalFiltered,
      page: pageNum,
      totalPages: Math.ceil(totalFiltered / limitNum) || 1,
      hasPrev: pageNum > 1,
      hasNext: pageNum * limitNum < totalFiltered,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get applications for a specific project owned by the business
 * @route   GET /api/applications/project/:projectId
 * @access  Private (business only)
 */
const getProjectApplicants = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { status } = req.query;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format',
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Verify ownership
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own this project listing.',
      });
    }

    const filter = { project: projectId };
    if (status && ['Pending', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn'].includes(status)) {
      filter.status = status;
    }

    const [applications, acceptedCount] = await Promise.all([
      Application.find(filter)
        .populate({
          path: 'student',
          select: 'name email studentProfile',
        })
        .sort({ createdAt: -1 }),
      Application.countDocuments({ project: projectId, status: 'Accepted' }),
    ]);

    res.status(200).json({
      success: true,
      project: {
        _id: project._id,
        title: project.title,
        openings: project.openings,
        acceptedCount,
        openingsRemaining: Math.max(0, project.openings - acceptedCount),
        status: project.status,
      },
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Shortlist an applicant (business only)
 * @route   PATCH /api/applications/:id/shortlist
 * @access  Private (business only)
 */
const shortlistApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reviewNotes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID format',
      });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Verify ownership
    if (application.business.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own the project associated with this application.',
      });
    }

    // Enforce valid transitions: Only Pending can be shortlisted
    if (application.status === 'Shortlisted') {
      return res.status(400).json({
        success: false,
        message: 'Application is already shortlisted.',
      });
    }

    if (application.status === 'Accepted') {
      return res.status(400).json({
        success: false,
        message: 'Cannot shortlist an already accepted candidate.',
      });
    }

    if (application.status === 'Rejected') {
      return res.status(400).json({
        success: false,
        message: 'Cannot shortlist a rejected application without re-opening.',
      });
    }

    if (application.status === 'Withdrawn') {
      return res.status(400).json({
        success: false,
        message: 'Cannot shortlist a withdrawn application.',
      });
    }

    application.status = 'Shortlisted';
    application.reviewedAt = new Date();
    if (reviewNotes !== undefined) application.reviewNotes = reviewNotes;

    await application.save();

    res.status(200).json({
      success: true,
      message: 'Candidate shortlisted successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Accept candidate application (enforces project opening limits)
 * @route   PATCH /api/applications/:id/accept
 * @access  Private (business only)
 */
const acceptApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reviewNotes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID format',
      });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Verify ownership
    if (application.business.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own the project associated with this application.',
      });
    }

    // Check valid status transitions: Pending or Shortlisted -> Accepted
    if (application.status === 'Accepted') {
      const existingEngagement = await Engagement.findOne({ application: application._id });
      return res.status(200).json({
        success: true,
        message: 'Application is already accepted.',
        data: application,
        engagement: existingEngagement,
      });
    }

    if (application.status === 'Rejected') {
      return res.status(400).json({
        success: false,
        message: 'Cannot accept a rejected application without a formal re-opening.',
      });
    }

    if (application.status === 'Withdrawn') {
      return res.status(400).json({
        success: false,
        message: 'Cannot accept an application that has been withdrawn by the student.',
      });
    }

    // Verify project status
    const project = await Project.findById(application.project);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Associated project not found',
      });
    }

    if (project.status === 'Closed' || project.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: `Cannot accept application: Project is currently ${project.status.toLowerCase()}.`,
      });
    }

    // Enforce opening limits
    const currentAccepted = await Application.countDocuments({
      project: application.project,
      status: 'Accepted',
    });

    if (currentAccepted >= project.openings) {
      return res.status(400).json({
        success: false,
        message: `Cannot accept application: Project has already filled all ${project.openings} available opening(s).`,
      });
    }

    application.status = 'Accepted';
    application.decidedAt = new Date();
    application.reviewedAt = application.reviewedAt || new Date();
    if (reviewNotes !== undefined) application.reviewNotes = reviewNotes;

    await application.save();

    // Phase 6: Create corresponding project engagement idempotently
    let engagement = await Engagement.findOne({ application: application._id });
    if (!engagement) {
      engagement = await Engagement.create({
        project: project._id,
        application: application._id,
        student: application.student,
        business: application.business,
        title: project.title,
        description: project.summary || project.description,
        startDate: new Date(),
        expectedCompletionDate: project.applicationDeadline,
        agreedBudget: application.proposedBudget,
        status: 'Active',
      });

      // Emitting in-app notifications
      // 1. To the student: Application Accepted & Workspace created
      await Notification.create({
        recipient: application.student,
        sender: req.user._id,
        engagement: engagement._id,
        type: 'Application Accepted',
        title: 'Application Accepted!',
        message: `Your application for "${project.title}" was accepted. A collaboration workspace is now active.`,
        relatedEntityType: 'Engagement',
        relatedEntityId: engagement._id,
      });

      // 2. To the business employer: Engagement Created
      await Notification.create({
        recipient: req.user._id,
        sender: req.user._id,
        engagement: engagement._id,
        type: 'Engagement Created',
        title: 'Engagement Workspace Created',
        message: `Active collaboration workspace initialized for project "${project.title}".`,
        relatedEntityType: 'Engagement',
        relatedEntityId: engagement._id,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Candidate application accepted successfully',
      data: application,
      engagement,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reject candidate application
 * @route   PATCH /api/applications/:id/reject
 * @access  Private (business only)
 */
const rejectApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason, reviewNotes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID format',
      });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Verify ownership
    if (application.business.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own the project associated with this application.',
      });
    }

    // Check valid status transitions: Pending or Shortlisted -> Rejected
    if (application.status === 'Rejected') {
      return res.status(400).json({
        success: false,
        message: 'Application is already rejected.',
      });
    }

    if (application.status === 'Accepted') {
      return res.status(400).json({
        success: false,
        message: 'Cannot reject an already accepted candidate directly.',
      });
    }

    if (application.status === 'Withdrawn') {
      return res.status(400).json({
        success: false,
        message: 'Cannot reject an application that has been withdrawn by the student.',
      });
    }

    application.status = 'Rejected';
    application.decidedAt = new Date();
    application.reviewedAt = application.reviewedAt || new Date();
    if (reason !== undefined) application.decisionReason = reason;
    if (reviewNotes !== undefined) application.reviewNotes = reviewNotes;

    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application rejected',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update business review notes (private to business)
 * @route   PATCH /api/applications/:id/notes
 * @access  Private (business only)
 */
const updateReviewNotes = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reviewNotes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID format',
      });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Verify ownership
    if (application.business.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own the project associated with this application.',
      });
    }

    application.reviewNotes = reviewNotes || '';
    application.reviewedAt = new Date();
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Review notes saved successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitApplication,
  getMyApplications,
  getApplicationById,
  withdrawApplication,
  getBusinessApplications,
  getProjectApplicants,
  shortlistApplication,
  acceptApplication,
  rejectApplication,
  updateReviewNotes,
};
