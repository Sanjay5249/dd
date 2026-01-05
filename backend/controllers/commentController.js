const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

// @desc    Create comment
// @route   POST /api/comments
// @access  Private
exports.createComment = async (req, res) => {
    try {
        const { content, postId, parentCommentId } = req.body;

        const post = await Post.findById(postId).populate('author', 'username');

        if (!post || post.isDeleted) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        const comment = await Comment.create({
            content,
            author: req.user._id,
            post: postId,
            parentComment: parentCommentId || null
        });

        // Increment comment count
        post.commentCount += 1;
        await post.save();

        await comment.populate('author', 'username avatar');

        // Notify post author (if not commenting on own post)
        if (post.author._id.toString() !== req.user._id.toString()) {
            await Notification.create({
                recipient: post.author._id,
                sender: req.user._id,
                type: 'comment',
                title: 'New Comment',
                message: `${req.user.username} commented on your post`,
                link: `/post/${post._id}`,
                relatedPost: post._id
            });

            const io = req.app.get('io');
            if (io) {
                io.to(post.author._id.toString()).emit('notification', {
                    type: 'comment',
                    post: post._id
                });
            }
        }

        // If replying to a comment, notify parent comment author
        if (parentCommentId) {
            const parentComment = await Comment.findById(parentCommentId);
            if (parentComment && parentComment.author.toString() !== req.user._id.toString()) {
                await Notification.create({
                    recipient: parentComment.author,
                    sender: req.user._id,
                    type: 'reply',
                    title: 'New Reply',
                    message: `${req.user.username} replied to your comment`,
                    link: `/post/${post._id}`,
                    relatedPost: post._id
                });

                const io = req.app.get('io');
                if (io) {
                    io.to(parentComment.author.toString()).emit('notification', {
                        type: 'reply',
                        post: post._id
                    });
                }
            }
        }

        res.status(201).json({
            success: true,
            data: comment
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get comments for a post
// @route   GET /api/comments/post/:postId
// @access  Public
exports.getComments = async (req, res) => {
    try {
        const { postId } = req.params;
        const { sort = 'top' } = req.query;

        let sortOption = {};
        switch (sort) {
            case 'new':
                sortOption = { createdAt: -1 };
                break;
            case 'old':
                sortOption = { createdAt: 1 };
                break;
            case 'top':
            default:
                sortOption = { voteScore: -1, createdAt: -1 };
        }

        const comments = await Comment.find({
            post: postId,
            isDeleted: false,
            parentComment: null // Only top-level comments
        })
            .populate('author', 'username avatar')
            .sort(sortOption);

        // Get replies for each comment
        const commentsWithReplies = await Promise.all(
            comments.map(async (comment) => {
                const replies = await Comment.find({
                    parentComment: comment._id,
                    isDeleted: false
                })
                    .populate('author', 'username avatar')
                    .sort({ createdAt: 1 });

                return {
                    ...comment.toObject(),
                    replies
                };
            })
        );

        res.status(200).json({
            success: true,
            data: commentsWithReplies
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get comments by user
// @route   GET /api/comments/user/:userId
// @access  Public
exports.getCommentsByUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { limit = 20 } = req.query;

        const comments = await Comment.find({
            author: userId,
            isDeleted: false
        })
            .populate('author', 'username avatar')
            .populate({
                path: 'post',
                select: 'title community',
                populate: {
                    path: 'community',
                    select: 'name'
                }
            })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit));

        res.status(200).json({
            success: true,
            data: comments
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Update comment
// @route   PUT /api/comments/:id
// @access  Private
exports.updateComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment || comment.isDeleted) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found'
            });
        }

        if (comment.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to edit this comment'
            });
        }

        comment.content = req.body.content;
        await comment.save();
        await comment.populate('author', 'username avatar');

        res.status(200).json({
            success: true,
            data: comment
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
exports.deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found'
            });
        }

        if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this comment'
            });
        }

        comment.isDeleted = true;
        comment.content = '[deleted]';
        await comment.save();

        // Decrement post comment count
        await Post.findByIdAndUpdate(comment.post, {
            $inc: { commentCount: -1 }
        });

        res.status(200).json({
            success: true,
            message: 'Comment deleted'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Vote on comment
// @route   POST /api/comments/:id/vote
// @access  Private
exports.voteComment = async (req, res) => {
    try {
        const { vote } = req.body;
        const comment = await Comment.findById(req.params.id);

        if (!comment || comment.isDeleted) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found'
            });
        }

        const userId = req.user._id;
        const hasUpvoted = comment.upvotes.includes(userId);
        const hasDownvoted = comment.downvotes.includes(userId);

        comment.upvotes = comment.upvotes.filter(id => id.toString() !== userId.toString());
        comment.downvotes = comment.downvotes.filter(id => id.toString() !== userId.toString());

        if (vote === 1 && !hasUpvoted) {
            comment.upvotes.push(userId);
        } else if (vote === -1 && !hasDownvoted) {
            comment.downvotes.push(userId);
        }

        comment.voteScore = comment.upvotes.length - comment.downvotes.length;
        await comment.save();

        res.status(200).json({
            success: true,
            data: {
                voteScore: comment.voteScore,
                userVote: comment.upvotes.includes(userId) ? 1 : comment.downvotes.includes(userId) ? -1 : 0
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
