const Task = require('../models/Task');
const Board = require('../models/Board');
const Column = require('../models/Column');

// Helper to log task activities
const logActivity = (task, userId, text) => {
  task.activities.push({
    user: userId,
    text,
  });
};

// @desc    Get all tasks assigned to the current user
// @route   GET /api/tasks/my
// @access  Private
const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      $or: [
        { assignees: req.user._id },
        { createdBy: req.user._id },
      ],
    })
      .populate('board', 'name category')
      .populate('column', 'name')
      .populate('assignees', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { boardId, columnId, title, description, dueDate, priority, labels, assignees } = req.body;

    if (!boardId || !columnId || !title) {
      return res.status(400).json({ success: false, message: 'Board ID, Column ID, and title are required' });
    }

    // Check if board and column exist
    const board = await Board.findById(boardId);
    if (!board) {
      return res.status(404).json({ success: false, message: 'Board not found' });
    }

    const column = await Column.findById(columnId);
    if (!column) {
      return res.status(404).json({ success: false, message: 'Column not found' });
    }

    // Count existing tasks in this column to calculate the default order index
    const tasksCount = await Task.countDocuments({ column: columnId });

    // Create task
    const task = new Task({
      board: boardId,
      column: columnId,
      title,
      description: description || '',
      dueDate,
      priority: priority || 'medium',
      labels: labels || [],
      assignees: assignees || [],
      createdBy: req.user._id,
      order: tasksCount,
    });

    // Log creation activity
    logActivity(task, req.user._id, 'created this task');

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignees', 'name email avatar')
      .populate('column', 'name')
      .populate('activities.user', 'name email avatar');

    res.status(201).json({
      success: true,
      data: populatedTask,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update task (with support for drag-and-drop reordering)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const { title, description, columnId, columnName, order, priority, labels, assignees, dueDate } = req.body;
    let activityText = '';
    let resolvedColumnId = columnId;

    // Resolve columnName to columnId if provided
    if (columnName && !resolvedColumnId) {
      let col = await Column.findOne({
        board: task.board,
        name: { $regex: new RegExp(`^${columnName.trim()}$`, 'i') },
      });
      if (!col) {
        // Create new column on the board if it doesn't exist
        const columnsCount = await Column.countDocuments({ board: task.board });
        col = new Column({
          name: columnName.trim(),
          board: task.board,
          order: columnsCount,
        });
        await col.save();
      }
      resolvedColumnId = col._id;
    }

    // Handle Drag-and-Drop Reordering Logic
    if (resolvedColumnId !== undefined && resolvedColumnId.toString() !== task.column.toString()) {
      // CASE 1: Moved to a different column
      const targetColumn = await Column.findById(resolvedColumnId);
      if (!targetColumn) {
        return res.status(404).json({ success: false, message: 'Target column not found' });
      }

      // Reorder tasks in the old column (shift remaining tasks down)
      const oldTasks = await Task.find({ column: task.column }).sort({ order: 1 });
      const filteredOld = oldTasks.filter((t) => t._id.toString() !== task._id.toString());
      for (let i = 0; i < filteredOld.length; i++) {
        filteredOld[i].order = i;
        await filteredOld[i].save();
      }

      // Insert task in the new column at the specified index position
      const newTasks = await Task.find({ column: resolvedColumnId }).sort({ order: 1 });
      const targetIndex = order !== undefined ? Math.min(order, newTasks.length) : newTasks.length;
      
      newTasks.splice(targetIndex, 0, task);
      
      // Update orders of all shifted tasks in the new column
      for (let i = 0; i < newTasks.length; i++) {
        newTasks[i].order = i;
        if (newTasks[i]._id.toString() === task._id.toString()) {
          newTasks[i].column = resolvedColumnId;
        }
        await newTasks[i].save();
      }

      activityText = `moved this task to "${targetColumn.name}"`;
      task.column = resolvedColumnId;
      task.order = targetIndex;
    } else if (order !== undefined && order !== task.order) {
      // CASE 2: Reordered within the SAME column
      const siblingTasks = await Task.find({ column: task.column }).sort({ order: 1 });
      const filtered = siblingTasks.filter((t) => t._id.toString() !== task._id.toString());
      const targetIndex = Math.min(order, filtered.length);
      
      filtered.splice(targetIndex, 0, task);
      
      // Re-save sibling orders
      for (let i = 0; i < filtered.length; i++) {
        filtered[i].order = i;
        await filtered[i].save();
      }
      
      task.order = targetIndex;
      activityText = 'reordered this task';
    }

    // Check priority change
    if (priority && priority !== task.priority) {
      activityText = `changed priority from "${task.priority}" to "${priority}"`;
      task.priority = priority;
    }

    // Check assignees change
    if (assignees !== undefined) {
      const oldIds = task.assignees.map((id) => id.toString()).sort().join(',');
      const newIds = (assignees || []).map((id) => id.toString()).sort().join(',');
      
      if (oldIds !== newIds) {
        task.assignees = assignees || [];
        if (!activityText) activityText = 'updated task allocations';
      }
    }

    // Check labels change
    if (labels !== undefined) {
      task.labels = labels || [];
    }

    // Update other basic fields
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (dueDate !== undefined) task.dueDate = dueDate;

    // Log activity
    if (activityText) {
      logActivity(task, req.user._id, activityText);
    } else if (title || description !== undefined || dueDate !== undefined || labels !== undefined) {
      logActivity(task, req.user._id, 'updated task details');
    }

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignees', 'name email avatar')
      .populate('column', 'name')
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

// @desc    Delete task and shift remaining tasks down
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const { column: columnId, _id: taskId } = task;

    // Delete task
    await Task.deleteOne({ _id: taskId });

    // Shift orders of remaining tasks in this column
    const remainingTasks = await Task.find({ column: columnId }).sort({ order: 1 });
    for (let i = 0; i < remainingTasks.length; i++) {
      remainingTasks[i].order = i;
      await remainingTasks[i].save();
    }

    res.json({
      success: true,
      message: 'Task removed successfully',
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

    task.comments.push({
      user: req.user._id,
      text,
    });

    logActivity(task, req.user._id, 'added a comment');

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignees', 'name email avatar')
      .populate('column', 'name')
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

    const comment = task.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    comment.deleteOne();

    logActivity(task, req.user._id, 'removed a comment');

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignees', 'name email avatar')
      .populate('column', 'name')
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
  getMyTasks,
  createTask,
  updateTask,
  deleteTask,
  addComment,
  deleteComment,
};
