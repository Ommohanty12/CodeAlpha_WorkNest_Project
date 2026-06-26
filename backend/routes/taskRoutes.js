const express = require('express');
const router = express.Router();
const {
  getMyTasks,
  createTask,
  updateTask,
  deleteTask,
  addComment,
  deleteComment,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/my')
  .get(getMyTasks);

router.route('/')
  .post(createTask);

router.route('/:id')
  .put(updateTask)
  .delete(deleteTask);

router.route('/:id/comments')
  .post(addComment);

router.route('/:id/comments/:commentId')
  .delete(deleteComment);

module.exports = router;
