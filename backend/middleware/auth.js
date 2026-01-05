const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - require authentication
exports.protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id);

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        if (!req.user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account has been deactivated'
            });
        }

        next();
    } catch (err) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }
};

// Optional auth - sets user if token exists but doesn't require it
exports.optionalAuth = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id);
        } catch (err) {
            // Token invalid, continue without user
        }
    }

    next();
};

// Admin only
exports.adminOnly = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Admin access required'
        });
    }
    next();
};

// Community admin check
exports.communityAdmin = async (req, res, next) => {
    const Community = require('../models/Community');
    const communityId = req.params.id || req.params.communityId || req.body.communityId;

    try {
        const community = await Community.findById(communityId);

        if (!community) {
            return res.status(404).json({
                success: false,
                message: 'Community not found'
            });
        }

        const isAdmin = community.admins.some(admin => admin.toString() === req.user._id.toString());
        const isCreator = community.creator.toString() === req.user._id.toString();

        if (!isAdmin && !isCreator && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'You must be a community admin to perform this action'
            });
        }

        req.community = community;
        next();
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
