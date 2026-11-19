const mongoose = require('mongoose');
const { Task, Engagement, Milestone, Notification } = require('../models');

/**
 * @desc    Create a new task within an engagement
 * @route   POST /api/tasks
 * @access  Private (Business only)
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate } = req.body;
    const engagementId = req.body.engagementId || req.body.engagement;
    const milestoneId = req.body.milestoneId || req.body.milestone;

    const engagement = await Engagement.findById(engagementId);
    if (!engagement) {
      return res.status(404).json({
        success: false,
        message: 'Engagement workspace not found',
      });
    }

    // Role check: Only business may define and assign tasks
    if (engagement.business.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only the employer business can create tasks in this workspace.',
      });
    }

    // If milestone provided, ensure it belongs to this engagement
    if (milestoneId) {
      const milestone = await Milestone.findById(milestoneId);
      if (!milestone || milestone.engagement.toString() !== engagementId) {
        return res.status(400).json({
          success: false,
          message: 'Specified milestone does not belong to this engagement workspace.',
        });
      }
    }

    const task = await Task.create({
      engagement: engagementId,
      milestone: milestoneId || null,
      title,
      description: description || '',
      assignedTo: engagement.student, // Automatically assigned to the student collaborator
      createdBy: req.user._id,
      priority: priority || 'Medium',
      status: 'Todo',
      dueDate: dueDate ? new Date(dueDate) : null,
    });

    // Notify student
    await Notification.create({
      recipient: engagement.student,
      sender: req.user._id,
      engagement: engagement._id,
      type: 'Task Assigned',
      title: 'New Task Assigned',
      message: `You were assigned a new task: "${task.title}". Priority: ${task.priority}.`,
      relatedEntityType: 'Task',
      relatedEntityId: task._id,
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all tasks for an engagement
 * @route   GET /api/tasks/engagement/:engagementId
 * @access  Private (Engagement participants only)
 */
const getTasksByEngagement = async (req, res, next) => {
  try {
    const { engagementId } = req.params;
    const { status, priority, milestoneId } = req.query;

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
        message: 'Forbidden: You are not authorized to access tasks for this workspace.',
      });
    }

    const filter = { engagement: engagementId };
    if (status && ['Todo', 'In Progress', 'In Review', 'Completed'].includes(status)) {
      filter.status = status;
    }
    if (priority && ['Low', 'Medium', 'High'].includes(priority)) {
      filter.priority = priority;
    }
    if (milestoneId && mongoose.Types.ObjectId.isValid(milestoneId)) {
      filter.milestone = milestoneId;
    }

    const tasks = await Task.find(filter)
      .populate('milestone', 'title sequenceNumber status')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    // Grouping counts for task board columns
    const [todoCount, inProgressCount, inReviewCount, completedCount] = await Promise.all([
      Task.countDocuments({ engagement: engagementId, status: 'Todo' }),
      Task.countDocuments({ engagement: engagementId, status: 'In Progress' }),
      Task.countDocuments({ engagement: engagementId, status: 'In Review' }),
      Task.countDocuments({ engagement: engagementId, status: 'Completed' }),
    ]);

    res.status(200).json({
      success: true,
      counts: {
        total: tasks.length,
        todo: todoCount,
        inProgress: inProgressCount,
        inReview: inReviewCount,
        completed: completedCount,
      },
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get task by ID
 * @route   GET /api/tasks/:id
 * @access  Private (Engagement participants only)
 */
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format',
      });
    }

    const task = await Task.findById(id).populate('engagement');
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const engagement = task.engagement;
    const isStudent = engagement.student.toString() === req.user._id.toString();
    const isBusiness = engagement.business.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isStudent && !isBusiness && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to view this task.',
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update task details (title, description, priority, dueDate)
 * @route   PUT /api/tasks/:id
 * @access  Private (Business only)
 */
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, priority, dueDate, milestoneId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format',
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const engagement = await Engagement.findById(task.engagement);
    if (engagement.business.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only the employer business can edit task specifications.',
      });
    }

    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority) task.priority = priority;
    if (dueDate) task.dueDate = new Date(dueDate);
    if (milestoneId) task.milestone = milestoneId;

    await task.save();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update task status (Todo -> In Progress -> In Review -> Completed)
 * @route   PATCH /api/tasks/:id/status
 * @access  Private (Student or Business)
 */
const updateTaskStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format',
      });
    }

    const validStatuses = ['Todo', 'In Progress', 'In Review', 'Completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid task status: must be one of ${validStatuses.join(', ')}`,
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const engagement = await Engagement.findById(task.engagement);
    const isStudent = engagement.student.toString() === req.user._id.toString();
    const isBusiness = engagement.business.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isStudent && !isBusiness && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to update this task.',
      });
    }

    task.status = status;
    if (status === 'Completed') {
      task.completedAt = new Date();
    } else {
      task.completedAt = null;
    }

    await task.save();

    // Notify the other participant
    const recipient = isBusiness ? engagement.student : engagement.business;
    await Notification.create({
      recipient,
      sender: req.user._id,
      engagement: engagement._id,
      type: 'Task Updated',
      title: 'Task Progress Updated',
      message: `Task "${task.title}" status changed to "${task.status}".`,
      relatedEntityType: 'Task',
      relatedEntityId: task._id,
    });

    res.status(200).json({
      success: true,
      message: `Task marked as ${task.status}`,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasksByEngagement,
  getTaskById,
  updateTask,
  updateTaskStatus,
};
