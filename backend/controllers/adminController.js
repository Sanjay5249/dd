const User = require('../models/User');
const Community = require('../models/Community');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalCommunities = await Community.countDocuments();
        const totalPosts = await Post.countDocuments({ isDeleted: false });
        const totalComments = await Comment.countDocuments({ isDeleted: false });

        // Get recent signups (last 7 days)
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const newUsers = await User.countDocuments({ createdAt: { $gte: weekAgo } });
        const newPosts = await Post.countDocuments({ createdAt: { $gte: weekAgo }, isDeleted: false });

        // Top communities
        const topCommunities = await Community.find()
            .sort({ memberCount: -1 })
            .limit(5)
            .select('name memberCount postCount icon');

        // Recent users
        const recentUsers = await User.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .select('username email role createdAt isActive');

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalCommunities,
                totalPosts,
                totalComments,
                newUsers,
                newPosts,
                topCommunities,
                recentUsers
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get all users (admin)
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getUsers = async (req, res) => {
    try {
        const { search, limit = 20, page = 1 } = req.query;

        let query = {};
        if (search) {
            query.$or = [
                { username: new RegExp(search, 'i') },
                { email: new RegExp(search, 'i') }
            ];
        }

        const users = await User.find(query)
            .select('-notificationSettings')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));

        const total = await User.countDocuments(query);

        res.status(200).json({
            success: true,
            count: users.length,
            total,
            data: users
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Update user (admin)
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
exports.updateUser = async (req, res) => {
    try {
        const { role, isActive } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role, isActive },
            { new: true, runValidators: true }
        ).select('-notificationSettings');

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

// @desc    Delete user (admin)
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Cannot delete yourself
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete your own account'
            });
        }

        // Remove user from all communities
        await Community.updateMany(
            { members: user._id },
            { $pull: { members: user._id, admins: user._id } }
        );

        // Mark user's posts as deleted
        await Post.updateMany(
            { author: user._id },
            { isDeleted: true }
        );

        await user.deleteOne();

        res.status(200).json({
            success: true,
            message: 'User deleted'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get all communities (admin)
// @route   GET /api/admin/communities
// @access  Private (Admin)
exports.getCommunities = async (req, res) => {
    try {
        const { search, limit = 20, page = 1 } = req.query;

        let query = {};
        if (search) {
            query.name = new RegExp(search, 'i');
        }

        const communities = await Community.find(query)
            .populate('creator', 'username')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));

        const total = await Community.countDocuments(query);

        res.status(200).json({
            success: true,
            count: communities.length,
            total,
            data: communities
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Delete community (admin)
// @route   DELETE /api/admin/communities/:id
// @access  Private (Admin)
exports.deleteCommunity = async (req, res) => {
    try {
        const community = await Community.findById(req.params.id);

        if (!community) {
            return res.status(404).json({
                success: false,
                message: 'Community not found'
            });
        }

        // Remove from all users
        await User.updateMany(
            { joinedCommunities: community._id },
            { $pull: { joinedCommunities: community._id, createdCommunities: community._id } }
        );

        // Delete all posts in community
        await Post.updateMany(
            { community: community._id },
            { isDeleted: true }
        );

        await community.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Community deleted'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get all posts (admin)
// @route   GET /api/admin/posts
// @access  Private (Admin)
exports.getPosts = async (req, res) => {
    try {
        const { search, community, limit = 20, page = 1 } = req.query;

        let query = { isDeleted: false };
        if (search) {
            query.title = new RegExp(search, 'i');
        }
        if (community) {
            query.community = community;
        }

        const posts = await Post.find(query)
            .populate('author', 'username')
            .populate('community', 'name')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));

        const total = await Post.countDocuments(query);

        res.status(200).json({
            success: true,
            count: posts.length,
            total,
            data: posts
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Delete post (admin)
// @route   DELETE /api/admin/posts/:id
// @access  Private (Admin)
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        // Mark as deleted instead of hard delete
        post.isDeleted = true;
        await post.save();

        // Decrease post count in community
        await Community.findByIdAndUpdate(post.community, {
            $inc: { postCount: -1 }
        });

        // Delete associated comments
        await Comment.updateMany(
            { post: post._id },
            { isDeleted: true }
        );

        res.status(200).json({
            success: true,
            message: 'Post deleted successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
