const express = require('express');
const router = express.Router();
const {
    getStats,
    getUsers,
    updateUser,
    deleteUser,
    getCommunities,
    deleteCommunity,
    getPosts,
    deletePost
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(protect);
router.use(adminOnly);

router.get('/stats', getStats);
router.route('/users')
    .get(getUsers);
router.route('/users/:id')
    .put(updateUser)
    .delete(deleteUser);
router.route('/communities')
    .get(getCommunities);
router.delete('/communities/:id', deleteCommunity);
router.get('/posts', getPosts);
router.delete('/posts/:id', deletePost);

module.exports = router;
