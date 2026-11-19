const mongoose = require('mongoose');
const { Deliverable, Milestone, Engagement, Notification } = require('../models');

/**
 * @desc    Submit initial milestone deliverable (Student only)
 * @route   POST /api/deliverables
 * @access  Private (Student only)
 */
const submitDeliverable = async (req, res, next) => {
  try {
    const { title, description, submissionUrl } = req.body;
    const engagementId = req.body.engagementId || req.body.engagement;
    const milestoneId = req.body.milestoneId || req.body.milestone;

    const engagement = await Engagement.findById(engagementId);
    if (!engagement) {
      return res.status(404).json({
        success: false,
        message: 'Engagement workspace not found',
      });
    }

    // Role check: Only the assigned student can submit deliverables
    if (engagement.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only the assigned student collaborator may submit deliverables.',
      });
    }

    const milestone = await Milestone.findById(milestoneId);
    if (!milestone || milestone.engagement.toString() !== engagementId) {
      return res.status(400).json({
        success: false,
        message: 'Specified milestone does not belong to this engagement workspace.',
      });
    }

    // Check if an initial deliverable already exists for this milestone
    let deliverable = await Deliverable.findOne({ engagement: engagementId, milestone: milestoneId });

    if (deliverable) {
      // If already approved, do not allow resubmission
      if (deliverable.status === 'Approved') {
        return res.status(400).json({
          success: false,
          message: 'This milestone deliverable has already been approved.',
        });
      }

      // Archive previous attempt into revisions history
      deliverable.revisions.push({
        version: deliverable.version,
        submissionUrl: deliverable.submissionUrl,
        description: deliverable.description,
        feedback: deliverable.feedback,
        status: deliverable.status,
        submittedAt: deliverable.submittedAt,
        reviewedAt: deliverable.reviewedAt,
      });

      deliverable.version += 1;
      deliverable.title = title || deliverable.title;
      deliverable.description = description || deliverable.description;
      deliverable.submissionUrl = submissionUrl;
      deliverable.status = 'Submitted';
      deliverable.feedback = '';
      deliverable.submittedAt = new Date();
      await deliverable.save();
    } else {
      deliverable = await Deliverable.create({
        engagement: engagementId,
        milestone: milestoneId,
        submittedBy: req.user._id,
        title,
        description: description || '',
        submissionUrl,
        status: 'Submitted',
        version: 1,
        revisions: [],
        submittedAt: new Date(),
      });
    }

    // Update milestone state
    milestone.status = 'Submitted';
    milestone.completionPercentage = Math.max(milestone.completionPercentage, 75);
    await milestone.save();

    // Notify business employer
    await Notification.create({
      recipient: engagement.business,
      sender: req.user._id,
      engagement: engagement._id,
      type: 'Deliverable Submitted',
      title: 'Deliverable Submitted for Review',
      message: `Student submitted deliverable (v${deliverable.version}) for milestone "${milestone.title}".`,
      relatedEntityType: 'Deliverable',
      relatedEntityId: deliverable._id,
    });

    res.status(201).json({
      success: true,
      message: `Deliverable v${deliverable.version} submitted successfully`,
      data: deliverable,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get deliverables for an engagement
 * @route   GET /api/deliverables/engagement/:engagementId
 * @access  Private (Engagement participants only)
 */
const getDeliverablesByEngagement = async (req, res, next) => {
  try {
    const { engagementId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(engagementId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid engagement ID format',
      });
    }

    const engagement = await Engagement.findById(engagementId);
    if (!engagement) {
      return res.status(404).json({
        success: false,
        message: 'Engagement workspace not found',
      });
    }

    const isStudent = engagement.student.toString() === req.user._id.toString();
    const isBusiness = engagement.business.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isStudent && !isBusiness && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to view deliverables in this workspace.',
      });
    }

    const deliverables = await Deliverable.find({ engagement: engagementId })
      .populate('milestone', 'title sequenceNumber dueDate status')
      .populate('submittedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: deliverables.length,
      data: deliverables,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get deliverables for a specific milestone
 * @route   GET /api/deliverables/milestone/:milestoneId
 * @access  Private (Engagement participants only)
 */
const getDeliverablesByMilestone = async (req, res, next) => {
  try {
    const { milestoneId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(milestoneId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid milestone ID format',
      });
    }

    const milestone = await Milestone.findById(milestoneId);
    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found',
      });
    }

    const engagement = await Engagement.findById(milestone.engagement);
    const isStudent = engagement.student.toString() === req.user._id.toString();
    const isBusiness = engagement.business.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isStudent && !isBusiness && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to access deliverables for this milestone.',
      });
    }

    const deliverable = await Deliverable.findOne({ milestone: milestoneId })
      .populate('milestone', 'title sequenceNumber status')
      .populate('submittedBy', 'name email');

    res.status(200).json({
      success: true,
      data: deliverable,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get deliverable by ID
 * @route   GET /api/deliverables/:id
 * @access  Private (Engagement participants only)
 */
const getDeliverableById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid deliverable ID format',
      });
    }

    const deliverable = await Deliverable.findById(id)
      .populate('milestone')
      .populate('submittedBy', 'name email studentProfile');

    if (!deliverable) {
      return res.status(404).json({
        success: false,
        message: 'Deliverable not found',
      });
    }

    const engagement = await Engagement.findById(deliverable.engagement);
    const isStudent = engagement.student.toString() === req.user._id.toString();
    const isBusiness = engagement.business.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isStudent && !isBusiness && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to access this deliverable.',
      });
    }

    res.status(200).json({
      success: true,
      data: deliverable,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Review deliverable submission (Approve or Request Revision) (Business only)
 * @route   PATCH /api/deliverables/:id/review
 * @access  Private (Business only)
 */
const reviewDeliverable = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, feedback } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid deliverable ID format',
      });
    }

    const deliverable = await Deliverable.findById(id);
    if (!deliverable) {
      return res.status(404).json({
        success: false,
        message: 'Deliverable not found',
      });
    }

    const engagement = await Engagement.findById(deliverable.engagement);
    const milestone = await Milestone.findById(deliverable.milestone);

    // CRITICAL SECURITY RULE: Student cannot review or approve their own deliverable!
    if (engagement.student.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Students cannot review or approve their own deliverables.',
      });
    }

    // CRITICAL SECURITY RULE: Unrelated businesses cannot review deliverables
    if (engagement.business.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own the project engagement associated with this deliverable.',
      });
    }

    if (status === 'Approved') {
      deliverable.status = 'Approved';
      deliverable.feedback = feedback || 'Deliverable approved without conditions.';
      deliverable.reviewedAt = new Date();

      if (milestone) {
        milestone.status = 'Approved';
        milestone.completionPercentage = 100;
        milestone.approvedAt = new Date();
        await milestone.save();
      }

      // Notify student
      await Notification.create({
        recipient: engagement.student,
        sender: req.user._id,
        engagement: engagement._id,
        type: 'Deliverable Approved',
        title: 'Deliverable Approved!',
        message: `Your deliverable for milestone "${milestone?.title || 'Milestone'}" was approved!`,
        relatedEntityType: 'Deliverable',
        relatedEntityId: deliverable._id,
      });
    } else if (status === 'Revision Requested') {
      deliverable.status = 'Revision Requested';
      deliverable.feedback = feedback || 'Please review requested modifications and resubmit.';
      deliverable.reviewedAt = new Date();

      if (milestone) {
        milestone.status = 'Revision Requested';
        await milestone.save();
      }

      // Notify student
      await Notification.create({
        recipient: engagement.student,
        sender: req.user._id,
        engagement: engagement._id,
        type: 'Revision Requested',
        title: 'Revision Requested on Deliverable',
        message: `Employer requested revisions on "${milestone?.title || 'Milestone'}": "${deliverable.feedback}".`,
        relatedEntityType: 'Deliverable',
        relatedEntityId: deliverable._id,
      });
    }

    await deliverable.save();

    // Recalculate engagement overall completion
    const [totalM, approvedM] = await Promise.all([
      Milestone.countDocuments({ engagement: engagement._id }),
      Milestone.countDocuments({ engagement: engagement._id, status: 'Approved' }),
    ]);

    if (totalM > 0) {
      engagement.completionPercentage = Math.round((approvedM / totalM) * 100);
      await engagement.save();
    }

    res.status(200).json({
      success: true,
      message: `Deliverable marked as ${deliverable.status}`,
      data: deliverable,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit revised deliverable preserving version history (Student only)
 * @route   POST /api/deliverables/:id/revisions
 * @access  Private (Student only)
 */
const submitRevision = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { submissionUrl, description } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid deliverable ID format',
      });
    }

    const deliverable = await Deliverable.findById(id);
    if (!deliverable) {
      return res.status(404).json({
        success: false,
        message: 'Deliverable not found',
      });
    }

    const engagement = await Engagement.findById(deliverable.engagement);
    if (engagement.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only the assigned student collaborator may submit revisions.',
      });
    }

    // Archive current attempt
    deliverable.revisions.push({
      version: deliverable.version,
      submissionUrl: deliverable.submissionUrl,
      description: deliverable.description,
      feedback: deliverable.feedback,
      status: deliverable.status,
      submittedAt: deliverable.submittedAt,
      reviewedAt: deliverable.reviewedAt,
    });

    deliverable.version += 1;
    deliverable.submissionUrl = submissionUrl;
    if (description !== undefined) deliverable.description = description;
    deliverable.status = 'Submitted';
    deliverable.feedback = '';
    deliverable.submittedAt = new Date();

    await deliverable.save();

    // Update milestone status back to Submitted
    const milestone = await Milestone.findById(deliverable.milestone);
    if (milestone) {
      milestone.status = 'Submitted';
      await milestone.save();
    }

    // Notify business
    await Notification.create({
      recipient: engagement.business,
      sender: req.user._id,
      engagement: engagement._id,
      type: 'Deliverable Submitted',
      title: 'Deliverable Revision Submitted',
      message: `Student submitted revision v${deliverable.version} for milestone "${milestone?.title || 'Milestone'}".`,
      relatedEntityType: 'Deliverable',
      relatedEntityId: deliverable._id,
    });

    res.status(200).json({
      success: true,
      message: `Revision v${deliverable.version} submitted successfully`,
      data: deliverable,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitDeliverable,
  getDeliverablesByEngagement,
  getDeliverablesByMilestone,
  getDeliverableById,
  reviewDeliverable,
  submitRevision,
};
