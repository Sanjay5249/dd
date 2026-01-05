const express = require('express');
const router = express.Router();
const {
    createComment,
    getComments,
    getCommentsByUser,
    updateComment,
    deleteComment,
    voteComment
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createComment);
router.get('/post/:postId', getComments);
router.get('/user/:userId', getCommentsByUser);
router.route('/:id')
    .put(protect, updateComment)
    .delete(protect, deleteComment);
router.post('/:id/vote', protect, voteComment);

module.exports = router;
