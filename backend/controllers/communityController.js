const Community = require('../models/Community');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { v4: uuidv4 } = require('uuid');

// @desc    Create community
// @route   POST /api/communities
// @access  Private
exports.createCommunity = async (req, res) => {
    try {
        const { name, description, isPrivate, rules } = req.body;

        // Escape special regex characters in name for safe pattern matching
        const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        // Check if community name exists (case-insensitive)
        const existing = await Community.findOne({ name: new RegExp(`^${escapedName}$`, 'i') });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: 'Community name already exists'
            });
        }

        const community = await Community.create({
            name,
            description,
            isPrivate: isPrivate || false,
            rules: rules ? (typeof rules === 'string' ? JSON.parse(rules) : rules) : [],
            icon: req.file ? `/uploads/${req.file.filename}` : '',
            creator: req.user._id,
            admins: [req.user._id],
            members: [req.user._id],
            memberCount: 1
        });

        // Add to user's created and joined communities
        await User.findByIdAndUpdate(req.user._id, {
            $push: {
                createdCommunities: community._id,
                joinedCommunities: community._id
            }
        });

        res.status(201).json({
            success: true,
            data: community
        });
    } catch (err) {
        console.error('Community creation error:', err);
        res.status(500).json({
            success: false,
            message: err.message || 'Server error'
        });
    }
};

// @desc    Get all communities
// @route   GET /api/communities
// @access  Public
exports.getCommunities = async (req, res) => {
    try {
        const { search, sort = 'memberCount', limit = 20, page = 1 } = req.query;

        let query = {};

        // Search filter - partial matching on name or description (case-insensitive)
        if (search) {
            // Escape special regex characters for safe search
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { name: { $regex: escapedSearch, $options: 'i' } },
                { description: { $regex: escapedSearch, $options: 'i' } }
            ];
        }

        // Don't show private communities to non-members unless searching
        if (!search && !req.user) {
            query.isPrivate = false;
        }

        const communities = await Community.find(query)
            .populate('creator', 'username avatar')
            .sort({ [sort]: -1 })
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

// @desc    Get single community
// @route   GET /api/communities/:id
// @access  Public
exports.getCommunity = async (req, res) => {
    try {
        const community = await Community.findById(req.params.id)
            .populate('creator', 'username avatar')
            .populate('admins', 'username avatar')
            .populate('members', 'username avatar');

        if (!community) {
            return res.status(404).json({
                success: false,
                message: 'Community not found'
            });
        }

        // Check if private community
        if (community.isPrivate) {
            const isMember = req.user && community.members.some(m => m._id.toString() === req.user._id.toString());
            const isAdmin = req.user && req.user.role === 'admin';

            if (!isMember && !isAdmin) {
                return res.status(200).json({
                    success: true,
                    data: {
                        _id: community._id,
                        name: community.name,
                        description: community.description,
                        icon: community.icon,
                        banner: community.banner,
                        memberCount: community.memberCount,
                        isPrivate: true,
                        restricted: true
                    }
                });
            }
        }

        res.status(200).json({
            success: true,
            data: community
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Update community
// @route   PUT /api/communities/:id
// @access  Private (Community Admin)
exports.updateCommunity = async (req, res) => {
    try {
        const { description, rules, banner, isPrivate } = req.body;

        // Build update object
        const updateData = {};
        if (description !== undefined) updateData.description = description;
        if (rules !== undefined) updateData.rules = typeof rules === 'string' ? JSON.parse(rules) : rules;
        if (banner !== undefined) updateData.banner = banner;
        if (isPrivate !== undefined) updateData.isPrivate = isPrivate === 'true' || isPrivate === true;

        // Handle file upload for icon
        if (req.file) {
            updateData.icon = `/uploads/${req.file.filename}`;
        }

        const community = await Community.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate('creator', 'username avatar')
            .populate('admins', 'username avatar')
            .populate('members', 'username avatar');

        res.status(200).json({
            success: true,
            data: community
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Delete community
// @route   DELETE /api/communities/:id
// @access  Private (Creator or Site Admin)
exports.deleteCommunity = async (req, res) => {
    try {
        const community = await Community.findById(req.params.id);

        if (!community) {
            return res.status(404).json({
                success: false,
                message: 'Community not found'
            });
        }

        // Only creator or site admin can delete
        if (community.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this community'
            });
        }

        // Remove from all users' joined/created communities
        await User.updateMany(
            { joinedCommunities: community._id },
            { $pull: { joinedCommunities: community._id } }
        );
        await User.updateMany(
            { createdCommunities: community._id },
            { $pull: { createdCommunities: community._id } }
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

// @desc    Join community
// @route   POST /api/communities/:id/join
// @access  Private
exports.joinCommunity = async (req, res) => {
    try {
        const community = await Community.findById(req.params.id);

        if (!community) {
            return res.status(404).json({
                success: false,
                message: 'Community not found'
            });
        }

        // Check if already member
        if (community.members.includes(req.user._id)) {
            // Still delete any pending invite notification
            await Notification.deleteMany({
                recipient: req.user._id,
                relatedCommunity: community._id,
                type: 'community_invite'
            });
            return res.status(400).json({
                success: false,
                message: 'Already a member of this community'
            });
        }

        // Check if user has a pending invite (for both public and private)
        const hasInvite = community.pendingInvites.find(i => i.email === req.user.email);

        // Check if private community
        if (community.isPrivate && !hasInvite) {
            return res.status(403).json({
                success: false,
                message: 'This is a private community. You need an invitation to join.'
            });
        }

        // Remove invite if exists
        if (hasInvite) {
            community.pendingInvites = community.pendingInvites.filter(i => i.email !== req.user.email);
        }

        community.members.push(req.user._id);
        community.memberCount = community.members.length;
        await community.save();

        await User.findByIdAndUpdate(req.user._id, {
            $push: { joinedCommunities: community._id }
        });

        // Delete any invite notifications for this community
        await Notification.deleteMany({
            recipient: req.user._id,
            relatedCommunity: community._id,
            type: 'community_invite'
        });

        // Notify all community admins about new member
        const io = req.app.get('io');
        const notifications = community.admins.map(adminId => ({
            recipient: adminId,
            sender: req.user._id,
            type: 'new_member',
            title: 'New Member',
            message: `${req.user.username} joined r/${community.name}`,
            link: `/r/${community._id}`,
            relatedCommunity: community._id
        }));

        if (notifications.length > 0) {
            await Notification.insertMany(notifications);

            // Emit socket events to admins
            if (io) {
                community.admins.forEach(adminId => {
                    io.to(adminId.toString()).emit('notification', {
                        type: 'new_member',
                        community: community.name,
                        username: req.user.username
                    });
                });
            }
        }

        res.status(200).json({
            success: true,
            message: 'Joined community successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Leave community
// @route   POST /api/communities/:id/leave
// @access  Private
exports.leaveCommunity = async (req, res) => {
    try {
        const community = await Community.findById(req.params.id);

        if (!community) {
            return res.status(404).json({
                success: false,
                message: 'Community not found'
            });
        }

        // Creator cannot leave
        if (community.creator.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'Creator cannot leave the community. Transfer ownership or delete the community.'
            });
        }

        // Remove from members and admins
        community.members = community.members.filter(m => m.toString() !== req.user._id.toString());
        community.admins = community.admins.filter(a => a.toString() !== req.user._id.toString());
        community.memberCount = community.members.length;
        await community.save();

        await User.findByIdAndUpdate(req.user._id, {
            $pull: { joinedCommunities: community._id }
        });

        res.status(200).json({
            success: true,
            message: 'Left community successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Invite user to community
// @route   POST /api/communities/:id/invite
// @access  Private (Community Admin)
exports.inviteUser = async (req, res) => {
    try {
        const { email } = req.body;
        const community = await Community.findById(req.params.id);

        if (!community) {
            return res.status(404).json({
                success: false,
                message: 'Community not found'
            });
        }

        // Check if user is admin
        const isAdmin = community.admins.some(a => a.toString() === req.user._id.toString());
        if (!isAdmin && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Only community admins can invite users'
            });
        }

        // Find user by email
        const invitedUser = await User.findOne({ email });

        // If user doesn't exist, inform the admin
        if (!invitedUser) {
            return res.status(404).json({
                success: false,
                message: 'No user found with this email address'
            });
        }

        // Check if user is already a member
        if (community.members.includes(invitedUser._id)) {
            return res.status(400).json({
                success: false,
                message: 'User is already a member of this community'
            });
        }

        // Check if already invited (via pending invites or notification)
        const existingInvite = community.pendingInvites.find(i => i.email === email);
        if (existingInvite) {
            return res.status(400).json({
                success: false,
                message: 'User has already been invited'
            });
        }

        // Add to pending invites
        const token = uuidv4();
        community.pendingInvites.push({
            email,
            invitedBy: req.user._id,
            token
        });
        await community.save();

        // Create notification for the user
        await Notification.create({
            recipient: invitedUser._id,
            sender: req.user._id,
            type: 'community_invite',
            title: 'Community Invitation',
            message: `${req.user.username} invited you to join r/${community.name}`,
            link: `/r/${community._id}`,
            relatedCommunity: community._id
        });

        // Emit socket event for real-time notification
        const io = req.app.get('io');
        if (io) {
            io.to(invitedUser._id.toString()).emit('notification', {
                type: 'community_invite',
                community: community.name,
                communityId: community._id
            });
        }

        res.status(200).json({
            success: true,
            message: `Invitation sent to ${invitedUser.username}`,
            invited: true
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Promote user to admin
// @route   POST /api/communities/:id/promote
// @access  Private (Community Admin)
exports.promoteToAdmin = async (req, res) => {
    try {
        const { userId } = req.body;
        const community = await Community.findById(req.params.id);

        if (!community) {
            return res.status(404).json({
                success: false,
                message: 'Community not found'
            });
        }

        // Check if requester is admin
        const isAdmin = community.admins.some(a => a.toString() === req.user._id.toString());
        if (!isAdmin && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Only community admins can promote users'
            });
        }

        // Check if user is a member
        if (!community.members.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: 'User must be a member to become admin'
            });
        }

        // Check if already admin
        if (community.admins.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: 'User is already an admin'
            });
        }

        community.admins.push(userId);
        await community.save();

        // Create notification
        await Notification.create({
            recipient: userId,
            sender: req.user._id,
            type: 'admin_promotion',
            title: 'Admin Promotion',
            message: `You've been promoted to admin of r/${community.name}`,
            link: `/community/${community._id}`,
            relatedCommunity: community._id
        });

        // Emit socket event
        const io = req.app.get('io');
        if (io) {
            io.to(userId.toString()).emit('notification', {
                type: 'admin_promotion',
                community: community.name
            });
        }

        res.status(200).json({
            success: true,
            message: 'User promoted to admin'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Remove admin
// @route   POST /api/communities/:id/demote
// @access  Private (Community Creator)
exports.demoteAdmin = async (req, res) => {
    try {
        const { userId } = req.body;
        const community = await Community.findById(req.params.id);

        if (!community) {
            return res.status(404).json({
                success: false,
                message: 'Community not found'
            });
        }

        // Only creator can demote admins
        if (community.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Only the community creator can demote admins'
            });
        }

        // Cannot demote creator
        if (community.creator.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: 'Cannot demote the community creator'
            });
        }

        community.admins = community.admins.filter(a => a.toString() !== userId);
        await community.save();

        res.status(200).json({
            success: true,
            message: 'Admin demoted'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get user's communities
// @route   GET /api/communities/my
// @access  Private
exports.getMyCommunities = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate('joinedCommunities', 'name icon memberCount')
            .populate('createdCommunities', 'name icon memberCount');

        res.status(200).json({
            success: true,
            data: {
                joined: user.joinedCommunities,
                created: user.createdCommunities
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
