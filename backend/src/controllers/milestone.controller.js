const mongoose = require('mongoose');
const { Milestone, Engagement, Deliverable, Notification } = require('../models');

/**
 * @desc    Create a new milestone within an engagement
 * @route   POST /api/milestones
 * @access  Private (Business only)
 */
const createMilestone = async (req, res, next) => {
  try {
    const { title, description, dueDate, startDate, sequenceNumber } = req.body;
    const engagementId = req.body.engagementId || req.body.engagement;

    const engagement = await Engagement.findById(engagementId);
    if (!engagement) {
      return res.status(404).json({
        success: false,
        message: 'Engagement workspace not found',
      });
    }

    // Verify ownership: Only business can define milestones
    if (engagement.business.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only the employer business can define milestones for this project.',
      });
    }

    // Determine sequence number if not passed
    let seq = sequenceNumber;
    if (!seq) {
      const highestSeq = await Milestone.findOne({ engagement: engagementId }).sort({ sequenceNumber: -1 });
      seq = highestSeq ? highestSeq.sequenceNumber + 1 : 1;
    }

    const milestone = await Milestone.create({
      engagement: engagementId,
      title,
      description: description || '',
      dueDate: new Date(dueDate),
      startDate: startDate ? new Date(startDate) : new Date(),
      sequenceNumber: seq,
      status: 'Not Started',
      createdBy: req.user._id,
    });

    // Notify the student participant
    await Notification.create({
      recipient: engagement.student,
      sender: req.user._id,
      engagement: engagement._id,
      type: 'Milestone Created',
      title: 'New Milestone Defined',
      message: `A new milestone "${milestone.title}" has been scheduled for "${engagement.title}".`,
      relatedEntityType: 'Milestone',
      relatedEntityId: milestone._id,
    });

    res.status(201).json({
      success: true,
      message: 'Milestone created successfully',
      data: milestone,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all milestones for an engagement
 * @route   GET /api/milestones/engagement/:engagementId
 * @access  Private (Engagement participants only)
 */
const getMilestonesByEngagement = async (req, res, next) => {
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
        message: 'Forbidden: You are not authorized to view milestones for this workspace.',
      });
    }

    const milestones = await Milestone.find({ engagement: engagementId }).sort({ sequenceNumber: 1, createdAt: 1 });

    res.status(200).json({
      success: true,
      count: milestones.length,
      data: milestones,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get milestone by ID
 * @route   GET /api/milestones/:id
 * @access  Private (Engagement participants only)
 */
const getMilestoneById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid milestone ID format',
      });
    }

    const milestone = await Milestone.findById(id).populate('engagement');
    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found',
      });
    }

    const engagement = milestone.engagement;
    const isStudent = engagement.student.toString() === req.user._id.toString();
    const isBusiness = engagement.business.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isStudent && !isBusiness && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to access this milestone.',
      });
    }

    res.status(200).json({
      success: true,
      data: milestone,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update milestone definition
 * @route   PUT /api/milestones/:id
 * @access  Private (Business only)
 */
const updateMilestone = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, dueDate, sequenceNumber } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid milestone ID format',
      });
    }

    const milestone = await Milestone.findById(id);
    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found',
      });
    }

    const engagement = await Engagement.findById(milestone.engagement);
    if (!engagement) {
      return res.status(404).json({
        success: false,
        message: 'Associated engagement not found',
      });
    }

    // Role check
    if (engagement.business.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only the employer business can edit milestone specifications.',
      });
    }

    if (title) milestone.title = title;
    if (description !== undefined) milestone.description = description;
    if (dueDate) milestone.dueDate = new Date(dueDate);
    if (sequenceNumber) milestone.sequenceNumber = sequenceNumber;

    await milestone.save();

    res.status(200).json({
      success: true,
      message: 'Milestone updated successfully',
      data: milestone,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update milestone status
 * @route   PATCH /api/milestones/:id/status
 * @access  Private (Business only for approval/revision; Student/Business for in progress)
 */
const updateMilestoneStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid milestone ID format',
      });
    }

    const validStatuses = ['Not Started', 'In Progress', 'Submitted', 'Approved', 'Revision Requested'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid milestone status: must be one of ${validStatuses.join(', ')}`,
      });
    }

    const milestone = await Milestone.findById(id);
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
        message: 'Forbidden: You are not authorized to update this milestone.',
      });
    }

    // Approval requires business role AND an approved deliverable
    if (status === 'Approved') {
      if (!isBusiness && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Students cannot approve milestones.',
        });
      }

      // Check for approved deliverable
      const approvedDeliverable = await Deliverable.findOne({
        milestone: milestone._id,
        status: 'Approved',
      });

      if (!approvedDeliverable) {
        return res.status(400).json({
          success: false,
          message: 'Cannot approve milestone without an approved deliverable submission.',
        });
      }

      milestone.status = 'Approved';
      milestone.completionPercentage = 100;
      milestone.approvedAt = new Date();
    } else if (status === 'Revision Requested') {
      if (!isBusiness && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Only the employer business can request revisions.',
        });
      }
      milestone.status = 'Revision Requested';
    } else {
      milestone.status = status;
      if (status === 'In Progress') {
        milestone.completionPercentage = Math.max(milestone.completionPercentage, 25);
      }
    }

    await milestone.save();

    // Recalculate engagement completion percentage
    const [totalM, approvedM] = await Promise.all([
      Milestone.countDocuments({ engagement: engagement._id }),
      Milestone.countDocuments({ engagement: engagement._id, status: 'Approved' }),
    ]);

    if (totalM > 0) {
      engagement.completionPercentage = Math.round((approvedM / totalM) * 100);
      await engagement.save();
    }

    // Notify the other party
    const recipient = isBusiness ? engagement.student : engagement.business;
    await Notification.create({
      recipient,
      sender: req.user._id,
      engagement: engagement._id,
      type: 'Milestone Updated',
      title: 'Milestone Status Updated',
      message: `Milestone "${milestone.title}" was marked as "${milestone.status}".`,
      relatedEntityType: 'Milestone',
      relatedEntityId: milestone._id,
    });

    res.status(200).json({
      success: true,
      message: `Milestone status updated to ${milestone.status}`,
      data: milestone,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createMilestone,
  getMilestonesByEngagement,
  getMilestoneById,
  updateMilestone,
  updateMilestoneStatus,
};
