const Board = require('../models/Board');
const Task = require('../models/Task');

// @desc    Get all boards for user
// @route   GET /api/boards
// @access  Private
const getBoards = async (req, res) => {
  try {
    // Find boards where user is either the owner or a member
    const boards = await Board.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    })
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: boards,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single board by ID with tasks populated
// @route   GET /api/boards/:id
// @access  Private
const getBoardById = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    if (!board) {
      return res.status(404).json({ success: false, message: 'Board not found' });
    }

    // Check permissions (must be owner or member)
    const isOwner = board.owner._id.toString() === req.user._id.toString();
    const isMember = board.members.some(
      (m) => m._id.toString() === req.user._id.toString()
    );

    if (!isOwner && !isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this board' });
    }

    // Fetch tasks for this board
    const tasks = await Task.find({ board: board._id })
      .populate('assignee', 'name email avatar')
      .populate('comments.user', 'name email avatar')
      .populate('activities.user', 'name email avatar')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      data: {
        board,
        tasks,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new board
// @route   POST /api/boards
// @access  Private
const createBoard = async (req, res) => {
  try {
    const { name, description, members } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Please add a board name' });
    }

    const board = await Board.create({
      name,
      description,
      owner: req.user._id,
      members: members || [],
    });

    const populatedBoard = await Board.findById(board._id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    res.status(201).json({
      success: true,
      data: populatedBoard,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update board
// @route   PUT /api/boards/:id
// @access  Private
const updateBoard = async (req, res) => {
  try {
    let board = await Board.findById(req.params.id);

    if (!board) {
      return res.status(404).json({ success: false, message: 'Board not found' });
    }

    // Only owner can update board metadata or change member lists
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this board' });
    }

    board = await Board.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    res.json({
      success: true,
      data: board,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete board
// @route   DELETE /api/boards/:id
// @access  Private
const deleteBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);

    if (!board) {
      return res.status(404).json({ success: false, message: 'Board not found' });
    }

    // Only owner can delete board
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this board' });
    }

    // Delete all tasks associated with this board
    await Task.deleteMany({ board: board._id });

    // Delete board
    await board.deleteOne();

    res.json({
      success: true,
      message: 'Board and all associated tasks removed',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getBoards,
  getBoardById,
  createBoard,
  updateBoard,
  deleteBoard,
};
