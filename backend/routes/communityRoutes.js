const express = require('express');
const router = express.Router();
const {
    createCommunity,
    getCommunities,
    getCommunity,
    updateCommunity,
    deleteCommunity,
    joinCommunity,
    leaveCommunity,
    inviteUser,
    promoteToAdmin,
    demoteAdmin,
    getMyCommunities
} = require('../controllers/communityController');
const { protect, optionalAuth, communityAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.route('/')
    .get(optionalAuth, getCommunities)
    .post(protect, upload.single('icon'), createCommunity);

router.get('/my', protect, getMyCommunities);

router.route('/:id')
    .get(optionalAuth, getCommunity)
    .put(protect, communityAdmin, upload.single('icon'), updateCommunity)
    .delete(protect, deleteCommunity);

router.post('/:id/join', protect, joinCommunity);
router.post('/:id/leave', protect, leaveCommunity);
router.post('/:id/invite', protect, inviteUser);
router.post('/:id/promote', protect, promoteToAdmin);
router.post('/:id/demote', protect, demoteAdmin);

module.exports = router;
