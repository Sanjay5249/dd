const Post = require('../models/Post');
const Community = require('../models/Community');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Create post
// @route   POST /api/posts
// @access  Private
exports.createPost = async (req, res) => {
    try {
        const { title, content, type, linkUrl, communityId, community: communityField } = req.body;

        // Accept either communityId or community field
        const commId = communityId || communityField;

        // Check if community exists
        const community = await Community.findById(commId);
        if (!community) {
            return res.status(404).json({
                success: false,
                message: 'Community not found'
            });
        }

        // Check if user is member
        if (!community.members.includes(req.user._id)) {
            return res.status(403).json({
                success: false,
                message: 'You must join the community to post'
            });
        }

        // Handle file upload
        let mediaUrl = '';
        if (req.file) {
            mediaUrl = `/uploads/${req.file.filename}`;
        }

        const post = await Post.create({
            title,
            content,
            type: type || 'text',
            mediaUrl,
            linkUrl,
            author: req.user._id,
            community: commId
        });

        // Increment community post count
        community.postCount += 1;
        await community.save();

        // Populate author info
        await post.populate('author', 'username avatar');
        await post.populate('community', 'name icon');

        // Notify community members (except author)
        const membersToNotify = community.members.filter(
            m => m.toString() !== req.user._id.toString()
        );

        // Create notifications in batch
        const notifications = membersToNotify.map(memberId => ({
            recipient: memberId,
            sender: req.user._id,
            type: 'new_post',
            title: 'New Post',
            message: `New post in r/${community.name}: "${title.substring(0, 50)}${title.length > 50 ? '...' : ''}"`,
            link: `/post/${post._id}`,
            relatedPost: post._id,
            relatedCommunity: community._id
        }));

        if (notifications.length > 0) {
            await Notification.insertMany(notifications);

            // Emit socket events
            const io = req.app.get('io');
            if (io) {
                membersToNotify.forEach(memberId => {
                    io.to(memberId.toString()).emit('notification', {
                        type: 'new_post',
                        post: post._id,
                        community: community.name
                    });
                });
            }
        }

        res.status(201).json({
            success: true,
            data: post
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get all posts (feed)
// @route   GET /api/posts
// @access  Public
exports.getPosts = async (req, res) => {
    try {
        const {
            community,
            author,
            sort = 'new',
            limit = 20,
            page = 1
        } = req.query;

        let query = { isDeleted: false };

        if (community) {
            query.community = community;
        }

        if (author) {
            query.author = author;
        }

        // Sort options
        let sortOption = {};
        switch (sort) {
            case 'top':
                sortOption = { voteScore: -1 };
                break;
            case 'hot':
                sortOption = { voteScore: -1, createdAt: -1 };
                break;
            case 'new':
            default:
                sortOption = { createdAt: -1 };
        }

        const posts = await Post.find(query)
            .populate('author', 'username avatar')
            .populate('community', 'name icon')
            .sort(sortOption)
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

// @desc    Get user's feed (posts from joined communities)
// @route   GET /api/posts/feed
// @access  Private
exports.getFeed = async (req, res) => {
    try {
        const { sort = 'new', limit = 20, page = 1 } = req.query;

        const user = await User.findById(req.user._id);
        const communityIds = user.joinedCommunities;

        let sortOption = {};
        switch (sort) {
            case 'top':
                sortOption = { voteScore: -1 };
                break;
            case 'hot':
                sortOption = { voteScore: -1, createdAt: -1 };
                break;
            case 'new':
            default:
                sortOption = { createdAt: -1 };
        }

        const posts = await Post.find({
            community: { $in: communityIds },
            isDeleted: false
        })
            .populate('author', 'username avatar')
            .populate('community', 'name icon')
            .sort(sortOption)
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));

        const total = await Post.countDocuments({
            community: { $in: communityIds },
            isDeleted: false
        });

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

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Public
exports.getPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('author', 'username avatar karma')
            .populate('community', 'name icon description');

        if (!post || post.isDeleted) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        res.status(200).json({
            success: true,
            data: post
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private (Author only)
exports.updatePost = async (req, res) => {
    try {
        let post = await Post.findById(req.params.id);

        if (!post || post.isDeleted) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        // Check ownership
        if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to edit this post'
            });
        }

        const { title, content } = req.body;
        post.title = title || post.title;
        post.content = content || post.content;
        post.updatedAt = Date.now();

        await post.save();
        await post.populate('author', 'username avatar');
        await post.populate('community', 'name icon');

        res.status(200).json({
            success: true,
            data: post
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private (Author or Admin)
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        // Check ownership or admin
        const isAuthor = post.author.toString() === req.user._id.toString();
        const community = await Community.findById(post.community);
        const isCommunityAdmin = community && community.admins.includes(req.user._id);
        const isSiteAdmin = req.user.role === 'admin';

        if (!isAuthor && !isCommunityAdmin && !isSiteAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this post'
            });
        }

        post.isDeleted = true;
        await post.save();

        // Decrement community post count
        if (community) {
            community.postCount = Math.max(0, community.postCount - 1);
            await community.save();
        }

        res.status(200).json({
            success: true,
            message: 'Post deleted'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Vote on post
// @route   POST /api/posts/:id/vote
// @access  Private
exports.votePost = async (req, res) => {
    try {
        const { vote } = req.body; // 1 for upvote, -1 for downvote, 0 to remove vote
        const post = await Post.findById(req.params.id);

        if (!post || post.isDeleted) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        const userId = req.user._id;
        const hasUpvoted = post.upvotes.includes(userId);
        const hasDownvoted = post.downvotes.includes(userId);

        // Remove existing votes
        post.upvotes = post.upvotes.filter(id => id.toString() !== userId.toString());
        post.downvotes = post.downvotes.filter(id => id.toString() !== userId.toString());

        // Add new vote
        if (vote === 1 && !hasUpvoted) {
            post.upvotes.push(userId);
        } else if (vote === -1 && !hasDownvoted) {
            post.downvotes.push(userId);
        }

        // Calculate vote score
        post.voteScore = post.upvotes.length - post.downvotes.length;
        await post.save();

        // Update author's karma
        const karmaChange = vote - (hasUpvoted ? 1 : hasDownvoted ? -1 : 0);
        if (karmaChange !== 0) {
            await User.findByIdAndUpdate(post.author, {
                $inc: { karma: karmaChange }
            });
        }

        res.status(200).json({
            success: true,
            data: {
                upvotes: post.upvotes.length,
                downvotes: post.downvotes.length,
                voteScore: post.voteScore,
                userVote: vote === 0 ? 0 : (post.upvotes.includes(userId) ? 1 : post.downvotes.includes(userId) ? -1 : 0)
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

// @desc    Pin/Unpin post
// @route   POST /api/posts/:id/pin
// @access  Private (Community Admin)
exports.togglePin = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        const community = await Community.findById(post.community);
        const isAdmin = community && community.admins.includes(req.user._id);
        const isSiteAdmin = req.user.role === 'admin';

        if (!isAdmin && !isSiteAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Only admins can pin posts'
            });
        }

        post.isPinned = !post.isPinned;
        await post.save();

        res.status(200).json({
            success: true,
            data: { isPinned: post.isPinned }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
