const express = require('express');
const router = express.Router();
const {
    register,
    login,
    getMe,
    updateProfile,
    updateNotificationSettings,
    updatePassword,
    getUserById,
    sendVerificationCode,
    verifyEmail,
    forgotPassword,
    verifyResetCode,
    resetPassword
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, upload.single('avatar'), updateProfile);
router.put('/notification-settings', protect, updateNotificationSettings);
router.put('/password', protect, updatePassword);
router.get('/user/:id', getUserById);

// Email verification routes
router.post('/send-verification-code', sendVerificationCode);
router.post('/verify-email', verifyEmail);

// Forgot password routes
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-code', verifyResetCode);
router.post('/reset-password', resetPassword);

module.exports = router;

