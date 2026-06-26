const Column = require('../models/Column');
const Task = require('../models/Task');
const Board = require('../models/Board');

// @desc    Get all columns for a board
// @route   GET /api/columns/board/:boardId
// @access  Private
const getColumnsByBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.boardId);
    if (!board) {
      return res.status(404).json({ success: false, message: 'Board not found' });
    }

    const columns = await Column.find({ board: req.params.boardId }).sort({ order: 1 });

    res.json({
      success: true,
      data: columns,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new column
// @route   POST /api/columns
// @access  Private
const createColumn = async (req, res) => {
  try {
    const { boardId, name } = req.body;

    if (!boardId || !name) {
      return res.status(400).json({ success: false, message: 'Board ID and column name are required' });
    }

    // Check if board exists
    const board = await Board.findById(boardId);
    if (!board) {
      return res.status(404).json({ success: false, message: 'Board not found' });
    }

    // Calculate dynamic sorting order (max + 1)
    const columnsCount = await Column.countDocuments({ board: boardId });
    
    const column = await Column.create({
      name,
      board: boardId,
      order: columnsCount,
    });

    res.status(201).json({
      success: true,
      data: column,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update column
// @route   PUT /api/columns/:id
// @access  Private
const updateColumn = async (req, res) => {
  try {
    const { name, order } = req.body;
    let column = await Column.findById(req.params.id);

    if (!column) {
      return res.status(404).json({ success: false, message: 'Column not found' });
    }

    const updateFields = {};
    if (name) updateFields.name = name;
    if (order !== undefined) updateFields.order = order;

    column = await Column.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      data: column,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete column and its associated tasks
// @route   DELETE /api/columns/:id
// @access  Private
const deleteColumn = async (req, res) => {
  try {
    const column = await Column.findById(req.params.id);

    if (!column) {
      return res.status(404).json({ success: false, message: 'Column not found' });
    }

    // Cascade delete all tasks under this column
    await Task.deleteMany({ column: column._id });

    // Delete column
    await Column.deleteOne({ _id: column._id });

    // Reorder remaining columns to keep them sequential
    const remainingColumns = await Column.find({ board: column.board }).sort({ order: 1 });
    for (let i = 0; i < remainingColumns.length; i++) {
      remainingColumns[i].order = i;
      await remainingColumns[i].save();
    }

    res.json({
      success: true,
      message: 'Column and its tasks successfully deleted',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getColumnsByBoard,
  createColumn,
  updateColumn,
  deleteColumn,
};
