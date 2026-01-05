const User = require('../models/User');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: existingUser.email === email ? 'Email already registered' : 'Username already taken'
            });
        }

        // Generate 6-digit verification code
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

        // Create user with verification code
        const user = await User.create({
            username,
            email,
            password,
            emailVerified: false,
            emailVerificationCode: verificationCode,
            emailVerificationExpires: Date.now() + 10 * 60 * 1000 // 10 minutes
        });

        // Log verification code to console
        console.log('\n========================================');
        console.log('📧 EMAIL VERIFICATION CODE');
        console.log('========================================');
        console.log(`User: ${username}`);
        console.log(`Email: ${email}`);
        console.log(`Code: ${verificationCode}`);
        console.log('Expires in: 10 minutes');
        console.log('========================================\n');

        res.status(201).json({
            success: true,
            message: 'Account created! Please check the console for your verification code.',
            email: email,
            verificationCode: verificationCode // For development: shows in browser console
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Check for user
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check password
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account has been deactivated'
            });
        }

        // Check if email is verified
        if (!user.emailVerified) {
            return res.status(401).json({
                success: false,
                message: 'Please verify your email before logging in',
                needsVerification: true,
                email: user.email
            });
        }

        sendTokenResponse(user, 200, res);
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .populate('joinedCommunities', 'name icon description memberCount postCount isPrivate')
            .populate('createdCommunities', 'name icon description memberCount postCount isPrivate');

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
    try {
        const fieldsToUpdate = {
            username: req.body.username,
            bio: req.body.bio,
        };

        // Handle avatar upload
        if (req.file) {
            // Set avatar path relative to server
            fieldsToUpdate.avatar = `/uploads/${req.file.filename}`;
        } else if (req.body.avatar) {
            fieldsToUpdate.avatar = req.body.avatar;
        }

        // Remove undefined fields
        Object.keys(fieldsToUpdate).forEach(key =>
            fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
        );

        const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Update notification settings
// @route   PUT /api/auth/notification-settings
// @access  Private
exports.updateNotificationSettings = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { notificationSettings: req.body },
            { new: true }
        );

        res.status(200).json({
            success: true,
            data: user.notificationSettings
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Update password
// @route   PUT /api/auth/password
// @access  Private
exports.updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user.id).select('+password');

        // Check current password
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        user.password = newPassword;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password updated successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get user by ID
// @route   GET /api/auth/user/:id
// @access  Public
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-notificationSettings')
            .populate('joinedCommunities', 'name icon memberCount')
            .populate('createdCommunities', 'name icon memberCount');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Send/Resend verification code
// @route   POST /api/auth/send-verification-code
// @access  Public
exports.sendVerificationCode = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'No user found with that email'
            });
        }

        if (user.emailVerified) {
            return res.status(400).json({
                success: false,
                message: 'Email is already verified'
            });
        }

        // Generate new 6-digit verification code
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

        // Update user with new code
        await User.findByIdAndUpdate(user._id, {
            emailVerificationCode: verificationCode,
            emailVerificationExpires: Date.now() + 10 * 60 * 1000 // 10 minutes
        });

        // Log verification code to console
        console.log('\n========================================');
        console.log('📧 EMAIL VERIFICATION CODE (RESEND)');
        console.log('========================================');
        console.log(`Email: ${email}`);
        console.log(`Code: ${verificationCode}`);
        console.log('Expires in: 10 minutes');
        console.log('========================================\n');

        res.status(200).json({
            success: true,
            message: 'Verification code sent to console (check backend terminal)'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Verify email with code
// @route   POST /api/auth/verify-email
// @access  Public
exports.verifyEmail = async (req, res) => {
    try {
        const { email, code } = req.body;

        const user = await User.findOne({ email }).select('+emailVerificationCode +emailVerificationExpires');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'No user found with that email'
            });
        }

        if (user.emailVerified) {
            return res.status(400).json({
                success: false,
                message: 'Email is already verified'
            });
        }

        if (!user.emailVerificationCode) {
            return res.status(400).json({
                success: false,
                message: 'No verification code found. Please request a new one.'
            });
        }

        if (Date.now() > user.emailVerificationExpires) {
            return res.status(400).json({
                success: false,
                message: 'Verification code has expired. Please request a new one.'
            });
        }

        if (user.emailVerificationCode !== code) {
            return res.status(400).json({
                success: false,
                message: 'Invalid verification code'
            });
        }

        // Mark email as verified
        await User.findByIdAndUpdate(user._id, {
            emailVerified: true,
            emailVerificationCode: undefined,
            emailVerificationExpires: undefined
        });

        console.log(`\n✅ Email verified successfully for: ${email}\n`);

        res.status(200).json({
            success: true,
            message: 'Email verified successfully! You can now log in.'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Store reset codes temporarily (in production, use Redis or database)
const resetCodes = new Map();

// @desc    Forgot password - send reset code
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'No user found with that email'
            });
        }

        // Generate 6-digit code
        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

        // Store code with expiry (10 minutes)
        resetCodes.set(email, {
            code: resetCode,
            expires: Date.now() + 10 * 60 * 1000 // 10 minutes
        });

        // Log to console (in production, send email)
        console.log('\n========================================');
        console.log('📧 PASSWORD RESET CODE');
        console.log('========================================');
        console.log(`Email: ${email}`);
        console.log(`Code: ${resetCode}`);
        console.log('Expires in: 10 minutes');
        console.log('========================================\n');

        res.status(200).json({
            success: true,
            message: 'Reset code sent to console (check backend terminal)'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Verify reset code
// @route   POST /api/auth/verify-reset-code
// @access  Public
exports.verifyResetCode = async (req, res) => {
    try {
        const { email, code } = req.body;

        const stored = resetCodes.get(email);

        if (!stored) {
            return res.status(400).json({
                success: false,
                message: 'No reset code found. Please request a new one.'
            });
        }

        if (Date.now() > stored.expires) {
            resetCodes.delete(email);
            return res.status(400).json({
                success: false,
                message: 'Reset code has expired. Please request a new one.'
            });
        }

        if (stored.code !== code) {
            return res.status(400).json({
                success: false,
                message: 'Invalid reset code'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Code verified successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Reset password with code
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
    try {
        const { email, code, newPassword } = req.body;

        const stored = resetCodes.get(email);

        if (!stored || stored.code !== code || Date.now() > stored.expires) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset code'
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.password = newPassword;
        await user.save();

        // Clear the reset code
        resetCodes.delete(email);

        console.log(`\n✅ Password reset successful for: ${email}\n`);

        res.status(200).json({
            success: true,
            message: 'Password reset successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Helper function to send token response
const sendTokenResponse = (user, statusCode, res) => {
    const token = user.getSignedJwtToken();

    res.status(statusCode).json({
        success: true,
        token,
        data: {
            _id: user._id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
            bio: user.bio,
            role: user.role,
            karma: user.karma,
            joinedCommunities: user.joinedCommunities,
            createdCommunities: user.createdCommunities,
            notificationSettings: user.notificationSettings,
            createdAt: user.createdAt
        }
    });
};
