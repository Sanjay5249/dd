const express = require('express');
const router = express.Router();
const {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

router.route('/')
    .get(protect, getNotifications)
    .delete(protect, clearAllNotifications);

router.put('/read-all', protect, markAllAsRead);
router.route('/:id')
    .delete(protect, deleteNotification);
router.put('/:id/read', protect, markAsRead);

module.exports = router;
