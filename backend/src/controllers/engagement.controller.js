const mongoose = require('mongoose');
const { Engagement, Project, User, Milestone, Task, Deliverable, Notification } = require('../models');

/**
 * @desc    Get all engagements for authenticated user (student or business)
 * @route   GET /api/engagements
 * @access  Private (student or business)
 */
const getEngagements = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const role = req.user.role;
    const { status, page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (role === 'student') {
      filter.student = userId;
    } else if (role === 'business') {
      filter.business = userId;
    } else if (role === 'admin') {
      // Admin may view all
    } else {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: University verifiers cannot access private project workspaces.',
      });
    }

    if (status && ['Active', 'On Hold', 'Completed', 'Cancelled'].includes(status)) {
      filter.status = status;
    }

    const [total, engagements] = await Promise.all([
      Engagement.countDocuments(filter),
      Engagement.find(filter)
        .populate({
          path: 'project',
          select: 'title category budgetType minBudget maxBudget currency duration',
        })
        .populate({
          path: 'student',
          select: 'name email studentProfile.university studentProfile.isVerified studentProfile.skills',
        })
        .populate({
          path: 'business',
          select: 'name email businessProfile.companyName businessProfile.industry',
        })
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limitNum),
    ]);

    // Live counts
    const baseFilter = role === 'student' ? { student: userId } : { business: userId };
    const [activeCount, completedCount, onHoldCount] = await Promise.all([
      Engagement.countDocuments({ ...baseFilter, status: 'Active' }),
      Engagement.countDocuments({ ...baseFilter, status: 'Completed' }),
      Engagement.countDocuments({ ...baseFilter, status: 'On Hold' }),
    ]);

    res.status(200).json({
      success: true,
      counts: {
        total,
        active: activeCount,
        completed: completedCount,
        onHold: onHoldCount,
      },
      count: engagements.length,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      data: engagements,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed engagement workspace by ID
 * @route   GET /api/engagements/:id
 * @access  Private (Participants only: student or business)
 */
const getEngagementById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid engagement ID format',
      });
    }

    const engagement = await Engagement.findById(id)
      .populate({
        path: 'project',
        select: 'title summary description category budgetType minBudget maxBudget currency duration workMode location openings applicationDeadline companyName',
      })
      .populate({
        path: 'student',
        select: 'name email studentProfile',
      })
      .populate({
        path: 'business',
        select: 'name email businessProfile',
      });

    if (!engagement) {
      return res.status(404).json({
        success: false,
        message: 'Engagement workspace not found',
      });
    }

    const isStudentParticipant = engagement.student && engagement.student._id.toString() === req.user._id.toString();
    const isBusinessParticipant = engagement.business && engagement.business._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isStudentParticipant && !isBusinessParticipant && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not an authorized participant in this collaboration workspace.',
      });
    }

    // Dynamic workspace metrics
    const [milestonesTotal, milestonesApproved, tasksTotal, tasksCompleted, pendingDeliverables] = await Promise.all([
      Milestone.countDocuments({ engagement: engagement._id }),
      Milestone.countDocuments({ engagement: engagement._id, status: 'Approved' }),
      Task.countDocuments({ engagement: engagement._id }),
      Task.countDocuments({ engagement: engagement._id, status: 'Completed' }),
      Deliverable.countDocuments({ engagement: engagement._id, status: 'Submitted' }),
    ]);

    // Recalculate engagement completion percentage based on approved milestones
    let calculatedPercentage = 0;
    if (milestonesTotal > 0) {
      calculatedPercentage = Math.round((milestonesApproved / milestonesTotal) * 100);
    } else if (tasksTotal > 0) {
      calculatedPercentage = Math.round((tasksCompleted / tasksTotal) * 100);
    }

    if (engagement.completionPercentage !== calculatedPercentage && engagement.status !== 'Completed') {
      engagement.completionPercentage = calculatedPercentage;
      await engagement.save();
    }

    res.status(200).json({
      success: true,
      data: engagement,
      metrics: {
        milestonesTotal,
        milestonesApproved,
        tasksTotal,
        tasksCompleted,
        pendingDeliverables,
        completionPercentage: engagement.completionPercentage,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update engagement status (Active, On Hold, Completed, Cancelled)
 * @route   PATCH /api/engagements/:id/status
 * @access  Private (Business only)
 */
const updateEngagementStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, cancellationReason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid engagement ID format',
      });
    }

    const validStatuses = ['Active', 'On Hold', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status: must be one of ${validStatuses.join(', ')}`,
      });
    }

    const engagement = await Engagement.findById(id);
    if (!engagement) {
      return res.status(404).json({
        success: false,
        message: 'Engagement not found',
      });
    }

    // Role check: Only the business participant (or admin) can alter engagement status
    const isBusinessParticipant = engagement.business.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isBusinessParticipant && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only the employer business can modify engagement status.',
      });
    }

    // Validation for completion: Check that milestones are approved
    if (status === 'Completed') {
      const [totalMilestones, pendingDeliverables, unapprovedMilestones] = await Promise.all([
        Milestone.countDocuments({ engagement: engagement._id }),
        Deliverable.countDocuments({ engagement: engagement._id, status: 'Submitted' }),
        Milestone.countDocuments({ engagement: engagement._id, status: { $ne: 'Approved' } }),
      ]);

      if (pendingDeliverables > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot complete engagement: There are ${pendingDeliverables} deliverable(s) pending review.`,
        });
      }

      if (totalMilestones > 0 && unapprovedMilestones > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot complete engagement: ${unapprovedMilestones} milestone(s) are not yet approved.`,
        });
      }

      engagement.status = 'Completed';
      engagement.completedAt = new Date();
      engagement.completionPercentage = 100;

      // Notify both participants
      await Notification.create({
        recipient: engagement.student,
        sender: req.user._id,
        engagement: engagement._id,
        type: 'Engagement Completed',
        title: 'Project Engagement Completed!',
        message: `Engagement "${engagement.title}" has been successfully completed by the employer.`,
        relatedEntityType: 'Engagement',
        relatedEntityId: engagement._id,
      });

      await Notification.create({
        recipient: engagement.business,
        sender: req.user._id,
        engagement: engagement._id,
        type: 'Engagement Completed',
        title: 'Project Engagement Completed',
        message: `You marked "${engagement.title}" as completed.`,
        relatedEntityType: 'Engagement',
        relatedEntityId: engagement._id,
      });
    } else if (status === 'Cancelled') {
      engagement.status = 'Cancelled';
      engagement.cancelledAt = new Date();
      engagement.cancellationReason = cancellationReason || '';
    } else {
      engagement.status = status;
    }

    await engagement.save();

    res.status(200).json({
      success: true,
      message: `Engagement status updated to ${engagement.status}`,
      data: engagement,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEngagements,
  getEngagementById,
  updateEngagementStatus,
};
