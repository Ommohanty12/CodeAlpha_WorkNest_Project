const express = require('express');
const router = express.Router();
const {
  getColumnsByBoard,
  createColumn,
  updateColumn,
  deleteColumn,
} = require('../controllers/columnController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .post(createColumn);

router.route('/:id')
  .put(updateColumn)
  .delete(deleteColumn);

router.route('/board/:boardId')
  .get(getColumnsByBoard);

module.exports = router;
