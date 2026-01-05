const express = require('express');
const router = express.Router();
const {
    createPost,
    getPosts,
    getFeed,
    getPost,
    updatePost,
    deletePost,
    votePost,
    togglePin
} = require('../controllers/postController');
const { protect, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.route('/')
    .get(optionalAuth, getPosts)
    .post(protect, upload.single('media'), createPost);

router.get('/feed', protect, getFeed);

router.route('/:id')
    .get(optionalAuth, getPost)
    .put(protect, updatePost)
    .delete(protect, deletePost);

router.post('/:id/vote', protect, votePost);
router.post('/:id/pin', protect, togglePin);

module.exports = router;
