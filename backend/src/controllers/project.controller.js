const mongoose = require('mongoose');
const { Project, User } = require('../models');

/**
 * Helper: Validate ObjectId
 */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Create a new project listing.
 * Route: POST /api/projects
 * Access: Private (Business only)
 */
const createProject = async (req, res, next) => {
  try {
    const businessId = req.user._id;
    const businessUser = req.user;

    const {
      title,
      summary,
      description,
      category,
      skills = [],
      budgetType = 'Fixed',
      minBudget,
      maxBudget,
      currency = 'INR',
      duration,
      startDate,
      applicationDeadline,
      openings = 1,
      workMode = 'Remote',
      location = 'Remote',
      experienceLevel = 'All Levels',
      deliverables = [],
      requirements = '',
      status = 'Draft',
    } = req.body;

    const targetStatus = status === 'Open' ? 'Open' : 'Draft';

    // If attempting to publish immediately upon creation, validate readiness
    if (targetStatus === 'Open') {
      const deadlineDate = new Date(applicationDeadline);
      if (isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Application deadline must be a future date to publish the project listing.',
        });
      }
      if (!skills || !Array.isArray(skills) || skills.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'At least one required skill must be added before publishing.',
        });
      }
    }

    const companyName =
      businessUser.businessProfile?.companyName?.trim() ||
      businessUser.name ||
      'Business Employer';

    const project = await Project.create({
      title: title.trim(),
      summary: summary.trim(),
      description: description.trim(),
      category: category.trim(),
      skills: Array.isArray(skills) ? skills.map((s) => s.trim()).filter(Boolean) : [],
      owner: businessId,
      companyName,
      budgetType,
      minBudget: Number(minBudget),
      maxBudget: Number(maxBudget),
      currency: currency.toUpperCase().trim(),
      duration: duration.trim(),
      startDate: startDate ? new Date(startDate) : undefined,
      applicationDeadline: new Date(applicationDeadline),
      openings: Number(openings) || 1,
      workMode,
      location: location ? location.trim() : 'Remote',
      experienceLevel,
      deliverables: Array.isArray(deliverables)
        ? deliverables.map((d) => d.trim()).filter(Boolean)
        : [],
      requirements: requirements ? requirements.trim() : '',
      status: targetStatus,
      publishedAt: targetStatus === 'Open' ? new Date() : undefined,
    });

    res.status(201).json({
      success: true,
      message:
        targetStatus === 'Open'
          ? 'Project created and published to the marketplace successfully!'
          : 'Project saved as draft successfully.',
      project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List projects owned by the authenticated business.
 * Route: GET /api/projects/my-projects
 * Access: Private (Business only)
 */
const getMyProjects = async (req, res, next) => {
  try {
    const businessId = req.user._id;
    const { status, search, page = 1, limit = 10, sort = 'newest' } = req.query;

    const query = { owner: businessId };

    if (status && status !== 'All') {
      query.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { summary: regex }, { category: regex }, { skills: regex }];
    }

    // Sort order
    let sortOptions = { createdAt: -1 };
    if (sort === 'deadline') sortOptions = { applicationDeadline: 1 };
    if (sort === 'budget_high') sortOptions = { maxBudget: -1 };
    if (sort === 'budget_low') sortOptions = { minBudget: 1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [projects, totalCount, statusCounts] = await Promise.all([
      Project.find(query).sort(sortOptions).skip(skip).limit(limitNum).lean(),
      Project.countDocuments(query),
      Project.aggregate([
        { $match: { owner: businessId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    // Format status metrics
    const counts = {
      total: 0,
      open: 0,
      draft: 0,
      closed: 0,
      inProgress: 0,
      completed: 0,
      cancelled: 0,
    };

    statusCounts.forEach((sc) => {
      counts.total += sc.count;
      if (sc._id === 'Open') counts.open = sc.count;
      if (sc._id === 'Draft') counts.draft = sc.count;
      if (sc._id === 'Closed') counts.closed = sc.count;
      if (sc._id === 'In Progress') counts.inProgress = sc.count;
      if (sc._id === 'Completed') counts.completed = sc.count;
      if (sc._id === 'Cancelled') counts.cancelled = sc.count;
    });

    const totalPages = Math.ceil(totalCount / limitNum) || 1;

    res.status(200).json({
      success: true,
      count: projects.length,
      totalCount,
      totalPages,
      currentPage: pageNum,
      counts,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Public & Student Marketplace Discovery.
 * Only discoverable projects with status 'Open' and active deadlines.
 * Route: GET /api/projects
 * Access: Public / Authenticated
 */
const getMarketplaceProjects = async (req, res, next) => {
  try {
    const {
      search,
      category,
      skill,
      workMode,
      experienceLevel,
      minBudget,
      maxBudget,
      sort = 'newest',
      page = 1,
      limit = 9,
    } = req.query;

    const now = new Date();

    // Base filter: Open status with active deadline and approved moderation (Pending Review, Rejected, and Removed are excluded)
    const filter = {
      status: 'Open',
      moderationStatus: { $nin: ['Pending Review', 'Rejected', 'Removed'] },
      applicationDeadline: { $gte: now },
    };

    // Keyword Search
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { summary: regex },
        { description: regex },
        { skills: regex },
        { companyName: regex },
        { location: regex },
      ];
    }

    // Category filter
    if (category && category.trim() && category !== 'All') {
      filter.category = category.trim();
    }

    // Skill filter (supports comma-separated string or array)
    if (skill) {
      const skillList = Array.isArray(skill)
        ? skill
        : skill.split(',').map((s) => s.trim()).filter(Boolean);
      if (skillList.length > 0) {
        filter.skills = { $in: skillList };
      }
    }

    // Work Mode filter
    if (workMode && workMode.trim() && workMode !== 'All') {
      filter.workMode = workMode.trim();
    }

    // Experience Level filter
    if (experienceLevel && experienceLevel.trim() && experienceLevel !== 'All') {
      filter.experienceLevel = experienceLevel.trim();
    }

    // Budget range filtering
    if (minBudget !== undefined && minBudget !== '') {
      filter.maxBudget = { ...(filter.maxBudget || {}), $gte: Number(minBudget) };
    }
    if (maxBudget !== undefined && maxBudget !== '') {
      filter.minBudget = { ...(filter.minBudget || {}), $lte: Number(maxBudget) };
    }

    // Sort options
    let sortOptions = { publishedAt: -1, createdAt: -1 };
    if (sort === 'deadline') {
      sortOptions = { applicationDeadline: 1 };
    } else if (sort === 'budget_high') {
      sortOptions = { maxBudget: -1 };
    } else if (sort === 'budget_low') {
      sortOptions = { minBudget: 1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [projects, totalCount] = await Promise.all([
      Project.find(filter)
        .populate('owner', 'name businessProfile.companyName businessProfile.location businessProfile.website businessProfile.isVerified')
        .sort(sortOptions)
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
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get skills-based recommended projects for students.
 * Route: GET /api/projects/recommendations
 * Access: Private (Student / Authenticated)
 */
const getRecommendedProjects = async (req, res, next) => {
  try {
    const studentUser = req.user;
    const studentSkills = studentUser?.studentProfile?.skills || [];
    const now = new Date();

    let filter = {
      status: 'Open',
      moderationStatus: { $nin: ['Pending Review', 'Rejected', 'Removed'] },
      applicationDeadline: { $gte: now },
    };

    if (studentSkills.length > 0) {
      filter.skills = { $in: studentSkills };
    }

    let recommended = await Project.find(filter)
      .populate('owner', 'name businessProfile.companyName')
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(6)
      .lean();

    // If student has no skills or matches are fewer than 3, backfill with newest open opportunities
    if (recommended.length < 3) {
      const existingIds = recommended.map((r) => r._id);
      const fallback = await Project.find({
        _id: { $nin: existingIds },
        status: 'Open',
        moderationStatus: { $nin: ['Pending Review', 'Rejected', 'Removed'] },
        applicationDeadline: { $gte: now },
      })
        .populate('owner', 'name businessProfile.companyName')
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(6 - recommended.length)
        .lean();

      recommended = [...recommended, ...fallback];
    }

    res.status(200).json({
      success: true,
      count: recommended.length,
      matchedSkillsCount: studentSkills.length,
      projects: recommended,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get distinct categories with active project counts.
 * Route: GET /api/projects/categories
 * Access: Public / Authenticated
 */
const getCategories = async (req, res, next) => {
  try {
    const counts = await Project.aggregate([
      {
        $match: {
          status: 'Open',
          moderationStatus: { $nin: ['Pending Review', 'Rejected', 'Removed'] },
          applicationDeadline: { $gte: new Date() },
        },
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json({
      success: true,
      categories: counts.map((c) => ({
        name: c._id,
        count: c.count,
      })),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get distinct active skills for quick filtering.
 * Route: GET /api/projects/skills
 * Access: Public / Authenticated
 */
const getSkills = async (req, res, next) => {
  try {
    const skills = await Project.distinct('skills', {
      status: 'Open',
      moderationStatus: { $nin: ['Pending Review', 'Rejected', 'Removed'] },
      applicationDeadline: { $gte: new Date() },
    });

    res.status(200).json({
      success: true,
      count: skills.length,
      skills: skills.sort(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get detailed project information by ID.
 * Route: GET /api/projects/:id
 * Access: Public / Authenticated (Drafts/Closed/Cancelled restricted to owner & admin)
 */
const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format.',
      });
    }

    const project = await Project.findById(id).populate(
      'owner',
      'name email businessProfile.companyName businessProfile.industry businessProfile.companySize businessProfile.location businessProfile.website businessProfile.isVerified'
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project listing not found.',
      });
    }

    // Access control: If project is in Draft or has not been approved by moderation, only owner and admin can view it
    const isRestrictedByModeration =
      project.moderationStatus === 'Pending Review' ||
      project.moderationStatus === 'Rejected' ||
      project.moderationStatus === 'Removed';

    const isDraft = project.status === 'Draft';

    if (isDraft || isRestrictedByModeration) {
      const isOwner =
        req.user && project.owner && req.user._id.toString() === project.owner._id.toString();
      const isAdmin = req.user && req.user.role === 'admin';

      if (!isOwner && !isAdmin) {
        let reason = 'This project is currently not open or publicly discoverable.';
        if (project.moderationStatus === 'Removed') {
          reason = 'This project has been removed by platform moderation.';
        } else if (project.moderationStatus === 'Rejected') {
          reason = 'This project was rejected by platform moderation.';
        } else if (project.moderationStatus === 'Pending Review') {
          reason = 'This project is currently pending administrative review.';
        } else if (isDraft) {
          reason = 'This project is currently an unpublished draft.';
        }

        return res.status(403).json({
          success: false,
          message: `Access restricted: ${reason}`,
        });
      }
    }

    res.status(200).json({
      success: true,
      project,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Edit / Update project details.
 * Route: PUT /api/projects/:id
 * Access: Private (Project Owner Business only)
 */
const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format.' });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project listing not found.' });
    }

    // Ownership check
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to edit this project listing.',
      });
    }

    // Disallow modifying terminal completed or cancelled projects
    if (project.status === 'Completed' || project.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: `Cannot edit a ${project.status.toLowerCase()} project listing. Please create a new listing.`,
      });
    }

    // Disallow modifying policy-removed projects
    if (project.moderationStatus === 'Removed') {
      return res.status(403).json({
        success: false,
        message: 'This project listing has been removed by platform moderation and cannot be edited.',
      });
    }

    const {
      title,
      summary,
      description,
      category,
      skills,
      budgetType,
      minBudget,
      maxBudget,
      currency,
      duration,
      startDate,
      applicationDeadline,
      openings,
      workMode,
      location,
      experienceLevel,
      deliverables,
      requirements,
    } = req.body;

    if (title !== undefined) project.title = title.trim();
    if (summary !== undefined) project.summary = summary.trim();
    if (description !== undefined) project.description = description.trim();
    if (category !== undefined) project.category = category.trim();
    if (skills !== undefined && Array.isArray(skills)) {
      project.skills = skills.map((s) => s.trim()).filter(Boolean);
    }
    if (budgetType !== undefined) project.budgetType = budgetType;
    if (minBudget !== undefined) project.minBudget = Number(minBudget);
    if (maxBudget !== undefined) project.maxBudget = Number(maxBudget);
    if (currency !== undefined) project.currency = currency.toUpperCase().trim();
    if (duration !== undefined) project.duration = duration.trim();
    if (startDate !== undefined) project.startDate = startDate ? new Date(startDate) : undefined;
    if (applicationDeadline !== undefined) {
      project.applicationDeadline = new Date(applicationDeadline);
    }
    if (openings !== undefined) project.openings = Number(openings);
    if (workMode !== undefined) project.workMode = workMode;
    if (location !== undefined) project.location = location.trim();
    if (experienceLevel !== undefined) project.experienceLevel = experienceLevel;
    if (deliverables !== undefined && Array.isArray(deliverables)) {
      project.deliverables = deliverables.map((d) => d.trim()).filter(Boolean);
    }
    if (requirements !== undefined) project.requirements = requirements.trim();

    // If project is currently Open, enforce deadline validity
    if (project.status === 'Open' && project.applicationDeadline < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Application deadline must remain in the future for an active open project.',
      });
    }

    await project.save();

    res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Publish a draft project to Open status.
 * Route: PATCH /api/projects/:id/publish
 * Access: Private (Project Owner Business only)
 */
const publishProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format.' });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project listing not found.' });
    }

    // Ownership check
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to publish this project.',
      });
    }

    if (project.status === 'Open') {
      return res.status(400).json({
        success: false,
        message: 'Project is already published and active in the marketplace.',
      });
    }

    // Disallow publishing removed or rejected projects
    if (project.moderationStatus === 'Removed' || project.moderationStatus === 'Rejected') {
      return res.status(400).json({
        success: false,
        message: `Cannot publish a project that is currently ${project.moderationStatus.toLowerCase()} by platform moderation. Please contact administration.`,
      });
    }

    // Validate completeness before publishing
    if (!project.applicationDeadline || new Date(project.applicationDeadline) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Application deadline must be a future date before publishing.',
      });
    }

    if (!project.skills || project.skills.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one required skill must be specified to publish this project.',
      });
    }

    project.status = 'Open';
    project.publishedAt = new Date();
    project.closedAt = undefined;
    project.cancelledAt = undefined;
    project.cancellationReason = '';

    await project.save();

    res.status(200).json({
      success: true,
      message: 'Project published to the marketplace successfully!',
      project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Revert an open project to Draft status.
 * Route: PATCH /api/projects/:id/unpublish
 * Access: Private (Project Owner Business only)
 */
const unpublishProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format.' });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project listing not found.' });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to unpublish this project.',
      });
    }

    if (project.status !== 'Open') {
      return res.status(400).json({
        success: false,
        message: `Only Open projects can be converted to draft. Current status: ${project.status}`,
      });
    }

    project.status = 'Draft';
    await project.save();

    res.status(200).json({
      success: true,
      message: 'Project has been moved to drafts and removed from public marketplace.',
      project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Close a project listing (no longer accepting applications).
 * Route: PATCH /api/projects/:id/close
 * Access: Private (Project Owner Business only)
 */
const closeProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format.' });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project listing not found.' });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to close this project.',
      });
    }

    if (project.status === 'Closed') {
      return res.status(400).json({
        success: false,
        message: 'Project is already closed.',
      });
    }

    project.status = 'Closed';
    project.closedAt = new Date();
    await project.save();

    res.status(200).json({
      success: true,
      message: 'Project has been closed successfully and will no longer accept proposals.',
      project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel a project listing with optional reason.
 * Route: PATCH /api/projects/:id/cancel
 * Access: Private (Project Owner Business only)
 */
const cancelProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason = '' } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format.' });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project listing not found.' });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to cancel this project.',
      });
    }

    if (project.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Project is already cancelled.',
      });
    }

    project.status = 'Cancelled';
    project.cancelledAt = new Date();
    project.cancellationReason = reason.trim();
    await project.save();

    res.status(200).json({
      success: true,
      message: 'Project has been cancelled.',
      project,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getMyProjects,
  getMarketplaceProjects,
  getRecommendedProjects,
  getCategories,
  getSkills,
  getProjectById,
  updateProject,
  publishProject,
  unpublishProject,
  closeProject,
  cancelProject,
};
