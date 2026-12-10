const mongoose = require('mongoose');
const {
  User,
  Project,
  Application,
  Engagement,
  VerificationRequest,
  AuditLog,
  RefreshToken,
} = require('../models');

/**
 * Helper: Validate ObjectId format
 */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Get comprehensive platform statistics.
 * Route: GET /api/admin/dashboard/stats
 * Access: Private (Admin only)
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      studentCount,
      businessCount,
      universityCount,
      adminCount,
      activeUsers,
      suspendedUsers,
      verifiedStudents,
      authorizedUniversities,
      totalProjects,
      openProjects,
      inProgressProjects,
      completedProjects,
      moderationApprovedProjects,
      moderationPendingProjects,
      moderationRejectedProjects,
      moderationRemovedProjects,
      totalApplications,
      pendingApplications,
      acceptedApplications,
      rejectedApplications,
      totalEngagements,
      activeEngagements,
      completedEngagements,
      totalVerifications,
      pendingVerifications,
      approvedVerifications,
      rejectedVerifications,
      totalAuditLogs,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'business' }),
      User.countDocuments({ role: 'university' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ status: 'active' }),
      User.countDocuments({ status: 'suspended' }),
      User.countDocuments({ role: 'student', 'studentProfile.isVerified': true }),
      User.countDocuments({ role: 'university', 'universityProfile.isAuthorized': true }),
      Project.countDocuments(),
      Project.countDocuments({ status: 'Open' }),
      Project.countDocuments({ status: 'In Progress' }),
      Project.countDocuments({ status: 'Completed' }),
      Project.countDocuments({ moderationStatus: 'Approved' }),
      Project.countDocuments({ moderationStatus: 'Pending Review' }),
      Project.countDocuments({ moderationStatus: 'Rejected' }),
      Project.countDocuments({ moderationStatus: 'Removed' }),
      Application.countDocuments(),
      Application.countDocuments({ status: 'Submitted' }),
      Application.countDocuments({ status: 'Accepted' }),
      Application.countDocuments({ status: 'Rejected' }),
      Engagement.countDocuments(),
      Engagement.countDocuments({ status: 'Active' }),
      Engagement.countDocuments({ status: 'Completed' }),
      VerificationRequest.countDocuments(),
      VerificationRequest.countDocuments({ status: 'Pending' }),
      VerificationRequest.countDocuments({ status: 'Approved' }),
      VerificationRequest.countDocuments({ status: 'Rejected' }),
      AuditLog.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        users: {
          total: totalUsers,
          students: studentCount,
          businesses: businessCount,
          universities: universityCount,
          admins: adminCount,
          active: activeUsers,
          suspended: suspendedUsers,
          verifiedStudents,
          authorizedUniversities,
        },
        projects: {
          total: totalProjects,
          open: openProjects,
          inProgress: inProgressProjects,
          completed: completedProjects,
          moderationApproved: moderationApprovedProjects,
          moderationPending: moderationPendingProjects,
          moderationRejected: moderationRejectedProjects,
          moderationRemoved: moderationRemovedProjects,
        },
        applications: {
          total: totalApplications,
          pending: pendingApplications,
          accepted: acceptedApplications,
          rejected: rejectedApplications,
        },
        engagements: {
          total: totalEngagements,
          active: activeEngagements,
          completed: completedEngagements,
        },
        verifications: {
          total: totalVerifications,
          pending: pendingVerifications,
          approved: approvedVerifications,
          rejected: rejectedVerifications,
        },
        auditLogs: {
          total: totalAuditLogs,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get recent system activity across registrations, listings, suspensions, and audit logs.
 * Route: GET /api/admin/dashboard/recent-activity
 * Access: Private (Admin only)
 */
const getRecentActivity = async (req, res, next) => {
  try {
    const [
      recentUsers,
      recentProjects,
      pendingModerationProjects,
      suspendedUsers,
      recentAuditLogs,
    ] = await Promise.all([
      User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name email role status createdAt')
        .lean(),
      Project.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('owner', 'name email businessProfile.companyName')
        .select('title companyName status moderationStatus createdAt')
        .lean(),
      Project.find({ moderationStatus: { $in: ['Pending Review', 'Rejected', 'Removed'] } })
        .sort({ updatedAt: -1 })
        .limit(5)
        .populate('owner', 'name email businessProfile.companyName')
        .select('title companyName status moderationStatus moderationReason updatedAt')
        .lean(),
      User.find({ status: 'suspended' })
        .sort({ suspendedAt: -1 })
        .limit(5)
        .populate('suspendedBy', 'name email')
        .select('name email role status suspensionReason suspendedAt suspendedBy')
        .lean(),
      AuditLog.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('actor', 'name email role')
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      activity: {
        recentUsers,
        recentProjects,
        pendingModerationProjects,
        suspendedUsers,
        recentAuditLogs,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get paginated list of users with search, role, and status filters.
 * Route: GET /api/admin/users
 * Access: Private (Admin only)
 */
const getUsers = async (req, res, next) => {
  try {
    const {
      search,
      role,
      status,
      sort = 'newest',
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (role && role !== 'all') {
      filter.role = role.trim();
    }

    if (status && status !== 'all') {
      filter.status = status.trim();
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { email: regex },
        { 'studentProfile.university': regex },
        { 'studentProfile.registrationNumber': regex },
        { 'businessProfile.companyName': regex },
        { 'universityProfile.institutionName': regex },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    } else if (sort === 'name_asc') {
      sortOption = { name: 1 };
    } else if (sort === 'name_desc') {
      sortOption = { name: -1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [users, totalCount] = await Promise.all([
      User.find(filter)
        .populate('suspendedBy', 'name email')
        .populate('reactivatedBy', 'name email')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCount / limitNum) || 1;

    res.status(200).json({
      success: true,
      count: users.length,
      totalCount,
      totalPages,
      currentPage: pageNum,
      users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get detailed profile and statistics for a specific user.
 * Route: GET /api/admin/users/:id
 * Access: Private (Admin only)
 */
const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID format' });
    }

    const user = await User.findById(id)
      .populate('suspendedBy', 'name email')
      .populate('reactivatedBy', 'name email')
      .populate('studentProfile.verifiedBy', 'name email')
      .populate('universityProfile.authorizedBy', 'name email')
      .populate('universityProfile.revokedBy', 'name email');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Role-specific metrics
    let relatedStats = {};
    if (user.role === 'student') {
      const [applicationsCount, engagementsCount] = await Promise.all([
        Application.countDocuments({ applicant: user._id }),
        Engagement.countDocuments({ student: user._id }),
      ]);
      relatedStats = { applicationsCount, engagementsCount };
    } else if (user.role === 'business') {
      const [projectsCount, openProjectsCount, engagementsCount] = await Promise.all([
        Project.countDocuments({ owner: user._id }),
        Project.countDocuments({ owner: user._id, status: 'Open' }),
        Engagement.countDocuments({ business: user._id }),
      ]);
      relatedStats = { projectsCount, openProjectsCount, engagementsCount };
    } else if (user.role === 'university') {
      const verificationsHandled = await VerificationRequest.countDocuments({
        reviewer: user._id,
      });
      relatedStats = { verificationsHandled };
    }

    // Recent audit logs for this user
    const auditLogs = await AuditLog.find({ targetId: user._id })
      .populate('actor', 'name email role')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.status(200).json({
      success: true,
      user: user.toJSON(),
      relatedStats,
      auditLogs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Suspend a user account with mandatory reason and concurrency protection.
 * Route: PATCH /api/admin/users/:id/suspend
 * Access: Private (Admin only)
 */
const suspendUser = async (req, res, next) => {
  const { id } = req.params;
  const { reason } = req.body;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid user ID format' });
  }

  if (!reason || !reason.trim()) {
    return res.status(400).json({
      success: false,
      message: 'A mandatory reason is required to suspend a user account.',
    });
  }

  // Self-suspension guard
  if (req.user._id.toString() === id) {
    return res.status(400).json({
      success: false,
      message: 'Administrators cannot suspend their own account.',
    });
  }

  const session = await mongoose.startSession();
  try {
    let targetUser;
    let previousStatus;

    await session.withTransaction(async () => {
      // Concurrency protection: If target is an administrator, serialize admin suspensions
      // by acquiring a write lock on a governance mutex document within the transaction.
      // This guarantees that concurrent admin suspensions are executed serially,
      // preventing two simultaneous requests from leaving the platform with 0 active admins.
      await mongoose.connection.collection('system_governance_locks').findOneAndUpdate(
        { _id: 'admin_suspension_mutex' },
        { $inc: { seq: 1 }, $set: { updatedAt: new Date() } },
        { upsert: true, session }
      );

      targetUser = await User.findById(id).session(session);
      if (!targetUser) {
        const err = new Error('Target user not found');
        err.statusCode = 404;
        throw err;
      }

      // Last active admin protection guard (evaluated atomically inside transaction)
      if (targetUser.role === 'admin') {
        const activeAdminsCount = await User.countDocuments({
          role: 'admin',
          status: 'active',
        }).session(session);

        if (activeAdminsCount <= 1) {
          const err = new Error('Cannot suspend the last active administrator on the platform.');
          err.statusCode = 400;
          throw err;
        }
      }

      previousStatus = targetUser.status;

      targetUser.status = 'suspended';
      targetUser.suspensionReason = reason.trim();
      targetUser.suspendedAt = new Date();
      targetUser.suspendedBy = req.user._id;

      await targetUser.save({ session });

      // Revoke all active refresh tokens for the suspended user atomically
      await RefreshToken.updateMany(
        { user: targetUser._id, revokedAt: null },
        {
          $set: {
            revokedAt: new Date(),
            revokedReason: 'Account suspended by administrator',
          },
        },
        { session }
      );

      // Create immutable audit log entry within the same atomic transaction
      await AuditLog.create(
        [
          {
            actor: req.user._id,
            action: 'USER_SUSPENDED',
            targetType: 'User',
            targetId: targetUser._id,
            description: `Suspended user account "${targetUser.name}" (${targetUser.email})`,
            reason: reason.trim(),
            previousValue: { status: previousStatus },
            newValue: { status: 'suspended', suspensionReason: reason.trim() },
            ipAddress: req.ip || '',
            userAgent: req.get('user-agent') || '',
          },
        ],
        { session }
      );
    });

    res.status(200).json({
      success: true,
      message: `User account "${targetUser.name}" has been suspended successfully.`,
      user: targetUser.toJSON(),
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * Reactivate a suspended user account.
 * Route: PATCH /api/admin/users/:id/reactivate
 * Access: Private (Admin only)
 */
const reactivateUser = async (req, res, next) => {
  const { id } = req.params;
  const { reason = 'Account reactivated by administrator' } = req.body;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid user ID format' });
  }

  const session = await mongoose.startSession();
  try {
    let targetUser;
    let previousStatus;

    await session.withTransaction(async () => {
      targetUser = await User.findById(id).session(session);
      if (!targetUser) {
        const err = new Error('Target user not found');
        err.statusCode = 404;
        throw err;
      }

      previousStatus = targetUser.status;

      targetUser.status = 'active';
      targetUser.suspensionReason = '';
      targetUser.reactivatedAt = new Date();
      targetUser.reactivatedBy = req.user._id;

      await targetUser.save({ session });

      // Create immutable audit log entry within the transaction
      await AuditLog.create(
        [
          {
            actor: req.user._id,
            action: 'USER_REACTIVATED',
            targetType: 'User',
            targetId: targetUser._id,
            description: `Reactivated user account "${targetUser.name}" (${targetUser.email})`,
            reason: reason ? reason.trim() : 'Account reactivated by administrator',
            previousValue: { status: previousStatus },
            newValue: { status: 'active' },
            ipAddress: req.ip || '',
            userAgent: req.get('user-agent') || '',
          },
        ],
        { session }
      );
    });

    res.status(200).json({
      success: true,
      message: `User account "${targetUser.name}" has been reactivated successfully.`,
      user: targetUser.toJSON(),
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * Get paginated list of projects with moderation and status filters.
 * Route: GET /api/admin/projects
 * Access: Private (Admin only)
 */
const getProjects = async (req, res, next) => {
  try {
    const {
      search,
      category,
      status,
      moderationStatus,
      sort = 'newest',
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (category && category !== 'all') {
      filter.category = category.trim();
    }

    if (status && status !== 'all') {
      filter.status = status.trim();
    }

    if (moderationStatus && moderationStatus !== 'all') {
      filter.moderationStatus = moderationStatus.trim();
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { summary: regex },
        { companyName: regex },
        { category: regex },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    } else if (sort === 'title_asc') {
      sortOption = { title: 1 };
    } else if (sort === 'deadline') {
      sortOption = { applicationDeadline: 1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [projects, totalCount] = await Promise.all([
      Project.find(filter)
        .populate('owner', 'name email businessProfile.companyName')
        .populate('moderatedBy', 'name email')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Project.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCount / limitNum) || 1;

    res.status(200).json({
      success: true,
      count: projects.length,
      totalCount,
      totalPages,
      currentPage: pageNum,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get project details with applications count, engagements, and moderation audit trail.
 * Route: GET /api/admin/projects/:id
 * Access: Private (Admin only)
 */
const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format' });
    }

    const project = await Project.findById(id)
      .populate('owner', 'name email businessProfile.companyName businessProfile.location')
      .populate('moderatedBy', 'name email');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const [applicationsCount, engagements] = await Promise.all([
      Application.countDocuments({ project: project._id }),
      Engagement.find({ project: project._id })
        .populate('student', 'name email')
        .populate('business', 'name email')
        .select('title status student business createdAt')
        .lean(),
    ]);

    const auditLogs = await AuditLog.find({ targetId: project._id })
      .populate('actor', 'name email role')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.status(200).json({
      success: true,
      project,
      applicationsCount,
      engagements,
      auditLogs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Approve a project listing for marketplace distribution.
 * Route: PATCH /api/admin/projects/:id/approve
 * Access: Private (Admin only)
 */
const approveProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format' });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const previousStatus = project.moderationStatus;

    // Ensure approval does not bypass normal project validation rules
    if (project.status === 'Open') {
      if (!project.applicationDeadline || new Date(project.applicationDeadline) <= new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Cannot approve an open project listing with an expired deadline. The employer must update the deadline first.',
        });
      }
      if (!project.skills || !Array.isArray(project.skills) || project.skills.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot approve an open project listing without required skills.',
        });
      }
    }

    project.moderationStatus = 'Approved';
    project.moderationReason = '';
    project.moderatedAt = new Date();
    project.moderatedBy = req.user._id;

    // Trigger full Mongoose schema validation before saving
    await project.validate();
    await project.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'PROJECT_APPROVED',
      targetType: 'Project',
      targetId: project._id,
      description: `Approved project listing "${project.title}"`,
      reason: req.body.reason ? req.body.reason.trim() : 'Project complies with platform quality guidelines',
      previousValue: { moderationStatus: previousStatus },
      newValue: { moderationStatus: 'Approved' },
      ipAddress: req.ip || '',
      userAgent: req.get('user-agent') || '',
    });

    res.status(200).json({
      success: true,
      message: `Project listing "${project.title}" has been approved.`,
      project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reject a project listing with mandatory reason.
 * Route: PATCH /api/admin/projects/:id/reject
 * Access: Private (Admin only)
 */
const rejectProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format' });
    }

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A mandatory reason is required to reject a project listing.',
      });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const previousStatus = project.moderationStatus;

    project.moderationStatus = 'Rejected';
    project.moderationReason = reason.trim();
    project.moderatedAt = new Date();
    project.moderatedBy = req.user._id;

    await project.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'PROJECT_REJECTED',
      targetType: 'Project',
      targetId: project._id,
      description: `Rejected project listing "${project.title}"`,
      reason: reason.trim(),
      previousValue: { moderationStatus: previousStatus },
      newValue: { moderationStatus: 'Rejected', moderationReason: reason.trim() },
      ipAddress: req.ip || '',
      userAgent: req.get('user-agent') || '',
    });

    res.status(200).json({
      success: true,
      message: `Project listing "${project.title}" has been rejected.`,
      project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove an inappropriate or policy-violating project listing.
 * Route: PATCH /api/admin/projects/:id/remove
 * Access: Private (Admin only)
 */
const removeProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format' });
    }

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A mandatory reason is required to remove a project listing from the platform.',
      });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const previousStatus = project.moderationStatus;

    project.moderationStatus = 'Removed';
    project.moderationReason = reason.trim();
    project.moderatedAt = new Date();
    project.moderatedBy = req.user._id;

    await project.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'PROJECT_REMOVED',
      targetType: 'Project',
      targetId: project._id,
      description: `Removed project listing "${project.title}" for policy non-compliance`,
      reason: reason.trim(),
      previousValue: { moderationStatus: previousStatus },
      newValue: { moderationStatus: 'Removed', moderationReason: reason.trim() },
      ipAddress: req.ip || '',
      userAgent: req.get('user-agent') || '',
    });

    res.status(200).json({
      success: true,
      message: `Project listing "${project.title}" has been removed from the platform.`,
      project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Restore a rejected or removed project listing to Approved status.
 * Route: PATCH /api/admin/projects/:id/restore
 * Access: Private (Admin only)
 */
const restoreProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason = 'Listing restored after compliance verification' } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format' });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const previousStatus = project.moderationStatus;

    // Ensure restoration does not bypass normal project validation rules
    if (project.status === 'Open') {
      if (!project.applicationDeadline || new Date(project.applicationDeadline) <= new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Cannot restore an open project listing with an expired deadline. The employer must update the deadline first.',
        });
      }
      if (!project.skills || !Array.isArray(project.skills) || project.skills.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot restore an open project listing without required skills.',
        });
      }
    }

    project.moderationStatus = 'Approved';
    project.moderationReason = '';
    project.moderatedAt = new Date();
    project.moderatedBy = req.user._id;

    // Trigger full Mongoose schema validation before saving
    await project.validate();
    await project.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'PROJECT_RESTORED',
      targetType: 'Project',
      targetId: project._id,
      description: `Restored project listing "${project.title}" to Approved status`,
      reason: reason.trim(),
      previousValue: { moderationStatus: previousStatus },
      newValue: { moderationStatus: 'Approved' },
      ipAddress: req.ip || '',
      userAgent: req.get('user-agent') || '',
    });

    res.status(200).json({
      success: true,
      message: `Project listing "${project.title}" has been restored to the marketplace.`,
      project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get paginated list of university accounts with authorization filter.
 * Route: GET /api/admin/universities
 * Access: Private (Admin only)
 */
const getUniversities = async (req, res, next) => {
  try {
    const {
      search,
      isAuthorized,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = { role: 'university' };

    if (isAuthorized === 'true') {
      filter['universityProfile.isAuthorized'] = true;
    } else if (isAuthorized === 'false') {
      filter['universityProfile.isAuthorized'] = false;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { email: regex },
        { 'universityProfile.institutionName': regex },
        { 'universityProfile.institutionCode': regex },
        { 'universityProfile.department': regex },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [universities, totalCount] = await Promise.all([
      User.find(filter)
        .populate('universityProfile.authorizedBy', 'name email')
        .populate('universityProfile.revokedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCount / limitNum) || 1;

    res.status(200).json({
      success: true,
      count: universities.length,
      totalCount,
      totalPages,
      currentPage: pageNum,
      universities,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Authorize a university verifier account.
 * Route: PATCH /api/admin/universities/:id/authorize
 * Access: Private (Admin only)
 */
const authorizeUniversity = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID format' });
    }

    const university = await User.findById(id);
    if (!university) {
      return res.status(404).json({ success: false, message: 'University account not found' });
    }

    if (university.role !== 'university') {
      return res.status(400).json({
        success: false,
        message: 'The target user account is not a university verifier.',
      });
    }

    if (!university.universityProfile) {
      university.universityProfile = {};
    }

    university.universityProfile.isAuthorized = true;
    university.universityProfile.authorizedAt = new Date();
    university.universityProfile.authorizedBy = req.user._id;

    await university.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'UNIVERSITY_AUTHORIZED',
      targetType: 'User',
      targetId: university._id,
      description: `Authorized university verification rights for "${university.name}" (${university.universityProfile?.institutionName || university.email})`,
      reason: req.body.reason ? req.body.reason.trim() : 'Institutional credentials verified by administrator',
      previousValue: { isAuthorized: false },
      newValue: { isAuthorized: true },
      ipAddress: req.ip || '',
      userAgent: req.get('user-agent') || '',
    });

    res.status(200).json({
      success: true,
      message: `University verifier authority granted to "${university.name}".`,
      user: university.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Revoke authorization for a university verifier account.
 * Route: PATCH /api/admin/universities/:id/revoke-authorization
 * Access: Private (Admin only)
 */
const revokeUniversityAuthorization = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason = 'Authority revoked by administrator' } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID format' });
    }

    const university = await User.findById(id);
    if (!university) {
      return res.status(404).json({ success: false, message: 'University account not found' });
    }

    if (university.role !== 'university') {
      return res.status(400).json({
        success: false,
        message: 'The target user account is not a university verifier.',
      });
    }

    if (!university.universityProfile) {
      university.universityProfile = {};
    }

    university.universityProfile.isAuthorized = false;
    university.universityProfile.revokedAt = new Date();
    university.universityProfile.revokedBy = req.user._id;

    await university.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'UNIVERSITY_AUTHORIZATION_REVOKED',
      targetType: 'User',
      targetId: university._id,
      description: `Revoked university verification rights for "${university.name}" (${university.universityProfile?.institutionName || university.email})`,
      reason: reason.trim(),
      previousValue: { isAuthorized: true },
      newValue: { isAuthorized: false },
      ipAddress: req.ip || '',
      userAgent: req.get('user-agent') || '',
    });

    res.status(200).json({
      success: true,
      message: `University verifier authority revoked for "${university.name}".`,
      user: university.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get paginated administrative audit logs.
 * Route: GET /api/admin/audit-logs
 * Access: Private (Admin only)
 */
const getAuditLogs = async (req, res, next) => {
  try {
    const {
      action,
      targetType,
      search,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {};

    if (action && action !== 'all') {
      filter.action = action.trim();
    }

    if (targetType && targetType !== 'all') {
      filter.targetType = targetType.trim();
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { description: regex },
        { reason: regex },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [logs, totalCount] = await Promise.all([
      AuditLog.find(filter)
        .populate('actor', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      AuditLog.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCount / limitNum) || 1;

    res.status(200).json({
      success: true,
      count: logs.length,
      totalCount,
      totalPages,
      currentPage: pageNum,
      logs,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getRecentActivity,
  getUsers,
  getUserById,
  suspendUser,
  reactivateUser,
  getProjects,
  getProjectById,
  approveProject,
  rejectProject,
  removeProject,
  restoreProject,
  getUniversities,
  authorizeUniversity,
  revokeUniversityAuthorization,
  getAuditLogs,
};
