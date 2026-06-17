const Task = require('../models/Task');
const Board = require('../models/Board');

// Helper to log task activities
const logActivity = (task, userId, text) => {
  task.activities.push({
    user: userId,
    text,
  });
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { boardId, title, description, status, dueDate, assignee } = req.body;

    if (!boardId || !title) {
      return res.status(400).json({ success: false, message: 'Board ID and title are required' });
    }

    // Check if board exists
    const board = await Board.findById(boardId);
    if (!board) {
      return res.status(404).json({ success: false, message: 'Board not found' });
    }

    // Create task
    const task = new Task({
      board: boardId,
      title,
      description: description || '',
      status: status || 'todo',
      dueDate,
      assignee: assignee || null,
    });

    // Log creation activity
    logActivity(task, req.user._id, 'created this task');

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignee', 'name email avatar')
      .populate('activities.user', 'name email avatar');

    res.status(201).json({
      success: true,
      data: populatedTask,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const { title, description, status, dueDate, assignee } = req.body;
    let activityText = '';

    // Check status change
    if (status && status !== task.status) {
      const statusLabels = { todo: 'To Do', inprogress: 'In Progress', done: 'Done' };
      activityText = `moved this task from "${statusLabels[task.status]}" to "${statusLabels[status]}"`;
      task.status = status;
    }

    // Check assignee change
    if (assignee !== undefined && String(assignee) !== String(task.assignee)) {
      task.assignee = assignee || null;
      if (assignee) {
        activityText = 'reassigned this task';
      } else {
        activityText = 'removed assignment';
      }
    }

    // Update other fields
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (dueDate !== undefined) task.dueDate = dueDate;

    // Log activity if there was a modification
    if (activityText) {
      logActivity(task, req.user._id, activityText);
    } else if (title || description !== undefined || dueDate !== undefined) {
      logActivity(task, req.user._id, 'updated task details');
    }

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignee', 'name email avatar')
      .populate('comments.user', 'name email avatar')
      .populate('activities.user', 'name email avatar');

    res.json({
      success: true,
      data: populatedTask,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    await task.deleteOne();

    res.json({
      success: true,
      message: 'Task removed',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
// @access  Private
const addComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ success: false, message: 'Comment text is required' });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Add comment
    task.comments.push({
      user: req.user._id,
      text,
    });

    // Log comment activity
    logActivity(task, req.user._id, 'added a comment');

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignee', 'name email avatar')
      .populate('comments.user', 'name email avatar')
      .populate('activities.user', 'name email avatar');

    res.status(201).json({
      success: true,
      data: populatedTask,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete comment from task
// @route   DELETE /api/tasks/:id/comments/:commentId
// @access  Private
const deleteComment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Find comment
    const comment = task.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    // Check permissions (comment author or task assignee/board owner might delete, but let's restrict to author)
    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    // Remove comment
    comment.deleteOne();

    // Log comment deletion activity
    logActivity(task, req.user._id, 'removed a comment');

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignee', 'name email avatar')
      .populate('comments.user', 'name email avatar')
      .populate('activities.user', 'name email avatar');

    res.json({
      success: true,
      data: populatedTask,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createTask,
  updateTask,
  deleteTask,
  addComment,
  deleteComment,
};
