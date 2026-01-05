import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    Box,
    Container,
    Paper,
    Typography,
    Avatar,
    IconButton,
    TextField,
    Button,
    CircularProgress,
    Divider,
} from '@mui/material';
import {
    ArrowUpward as UpvoteIcon,
    ArrowDownward as DownvoteIcon,
    ChatBubbleOutline as CommentIcon,
    Share as ShareIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { postAPI, commentAPI } from '../services/api';
import { formatDistanceToNow, formatNumber } from '../utils/dateUtils';
import Sidebar from '../components/common/Sidebar';
import toast from 'react-hot-toast';

const PostDetail = () => {
    const { id } = useParams();
    const { user, isAuthenticated } = useAuth();
    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [commentText, setCommentText] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [voteScore, setVoteScore] = useState(0);
    const [userVote, setUserVote] = useState(0);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [postRes, commentsRes] = await Promise.all([
                    postAPI.getOne(id),
                    commentAPI.getByPost(id),
                ]);
                setPost(postRes.data.data);
                setComments(commentsRes.data.data || []);
                setVoteScore(postRes.data.data.voteScore || 0);
                if (user) {
                    setUserVote(
                        postRes.data.data.upvotes?.includes(user._id) ? 1 :
                            postRes.data.data.downvotes?.includes(user._id) ? -1 : 0
                    );
                }
            } catch (error) {
                console.error('Failed to fetch post:', error);
                toast.error('Failed to load post');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, user]);

    const handleVote = async (vote) => {
        if (!isAuthenticated) {
            toast.error('Please login to vote');
            return;
        }
        try {
            const newVote = userVote === vote ? 0 : vote;
            const response = await postAPI.vote(id, newVote);
            setVoteScore(response.data.data.voteScore);
            setUserVote(newVote);
        } catch (error) {
            toast.error('Failed to vote');
        }
    };

    const handleSubmitComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;

        setSubmitting(true);
        try {
            const response = await commentAPI.create({
                content: commentText,
                postId: id,
            });
            setComments([{ ...response.data.data, replies: [] }, ...comments]);
            setCommentText('');
            setPost(prev => ({ ...prev, commentCount: prev.commentCount + 1 }));
            toast.success('Comment added!');
        } catch (error) {
            toast.error('Failed to add comment');
        } finally {
            setSubmitting(false);
        }
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied!');
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!post) {
        return (
            <Container maxWidth="md" sx={{ py: 4, textAlign: 'center' }}>
                <Typography variant="h5">Post not found</Typography>
            </Container>
        );
    }

    return (
        <Box sx={{ bgcolor: 'background.default', minHeight: 'calc(100vh - 64px)', py: 3 }}>
            <Container maxWidth="lg">
                <Box sx={{ display: 'flex', gap: 3 }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Paper sx={{ display: 'flex' }}>
                            {/* Vote Column */}
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    p: 1,
                                    bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'grey.50',
                                    minWidth: 50,
                                }}
                            >
                                <IconButton
                                    onClick={() => handleVote(1)}
                                    sx={{ color: userVote === 1 ? 'primary.main' : 'grey.500' }}
                                >
                                    <UpvoteIcon />
                                </IconButton>
                                <Typography fontWeight={600} sx={{ color: userVote === 1 ? 'primary.main' : userVote === -1 ? '#7193FF' : 'text.primary' }}>
                                    {formatNumber(voteScore)}
                                </Typography>
                                <IconButton
                                    onClick={() => handleVote(-1)}
                                    sx={{ color: userVote === -1 ? '#7193FF' : 'grey.500' }}
                                >
                                    <DownvoteIcon />
                                </IconButton>
                            </Box>

                            {/* Content */}
                            <Box sx={{ flex: 1, p: 2 }}>
                                {/* Header */}
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                    <Avatar
                                        component={Link}
                                        to={`/r/${post.community?._id}`}
                                        src={post.community?.icon}
                                        sx={{ width: 24, height: 24 }}
                                    >
                                        {post.community?.name?.[0]?.toUpperCase()}
                                    </Avatar>
                                    <Typography
                                        component={Link}
                                        to={`/r/${post.community?._id}`}
                                        variant="body2"
                                        fontWeight={600}
                                        sx={{ textDecoration: 'none', color: 'text.primary', '&:hover': { textDecoration: 'underline' } }}
                                    >
                                        r/{post.community?.name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">•</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Posted by{' '}
                                        <Box component={Link} to={`/user/${post.author?._id}`} sx={{ textDecoration: 'none', color: 'inherit', '&:hover': { textDecoration: 'underline' } }}>
                                            u/{post.author?.username}
                                        </Box>
                                        {' '}{formatDistanceToNow(post.createdAt)}
                                    </Typography>
                                </Box>

                                {/* Title */}
                                <Typography variant="h5" fontWeight={500} gutterBottom>
                                    {post.title}
                                </Typography>

                                {/* Content */}
                                {post.type === 'text' && post.content && (
                                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', mb: 2 }}>
                                        {post.content}
                                    </Typography>
                                )}

                                {post.type === 'link' && post.linkUrl && (
                                    <Typography
                                        component="a"
                                        href={post.linkUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        color="primary"
                                        sx={{ display: 'block', mb: 2 }}
                                    >
                                        {post.linkUrl}
                                    </Typography>
                                )}

                                {post.type === 'image' && post.mediaUrl && (
                                    <Box sx={{ my: 2 }}>
                                        <img
                                            src={`${API_URL.replace('/api', '')}${post.mediaUrl}`}
                                            alt={post.title}
                                            style={{ maxWidth: '100%', borderRadius: 8 }}
                                        />
                                    </Box>
                                )}

                                {post.type === 'video' && post.mediaUrl && (
                                    <Box sx={{ my: 2 }}>
                                        <video
                                            src={`${API_URL.replace('/api', '')}${post.mediaUrl}`}
                                            controls
                                            style={{ maxWidth: '100%', borderRadius: 8 }}
                                        />
                                    </Box>
                                )}

                                {/* Actions */}
                                <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.5, borderRadius: 1, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'grey.100' }}>
                                        <CommentIcon fontSize="small" />
                                        <Typography variant="body2" fontWeight={600}>
                                            {formatNumber(post.commentCount || 0)} Comments
                                        </Typography>
                                    </Box>
                                    <Box
                                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.5, borderRadius: 1, cursor: 'pointer', '&:hover': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'grey.100' } }}
                                        onClick={handleShare}
                                    >
                                        <ShareIcon fontSize="small" />
                                        <Typography variant="body2" fontWeight={600}>Share</Typography>
                                    </Box>
                                </Box>

                                <Divider sx={{ my: 2 }} />

                                {/* Comment Form */}
                                {isAuthenticated ? (
                                    <Box component="form" onSubmit={handleSubmitComment} sx={{ mb: 3 }}>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            Comment as {user?.username}
                                        </Typography>
                                        <TextField
                                            fullWidth
                                            multiline
                                            rows={4}
                                            placeholder="What are your thoughts?"
                                            value={commentText}
                                            onChange={(e) => setCommentText(e.target.value)}
                                            sx={{ mb: 1 }}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                            <Button type="submit" variant="contained" disabled={!commentText.trim() || submitting}>
                                                {submitting ? 'Posting...' : 'Comment'}
                                            </Button>
                                        </Box>
                                    </Box>
                                ) : (
                                    <Box sx={{ textAlign: 'center', py: 2, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'grey.50', borderRadius: 1, mb: 3 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            <Link to="/login" style={{ color: '#0079D3' }}>Log in</Link> or{' '}
                                            <Link to="/register" style={{ color: '#0079D3' }}>sign up</Link> to leave a comment
                                        </Typography>
                                    </Box>
                                )}

                                {/* Comments */}
                                <Box>
                                    {comments.length === 0 ? (
                                        <Typography color="text.secondary" textAlign="center" py={4}>
                                            No comments yet. Be the first!
                                        </Typography>
                                    ) : (
                                        comments.map((comment) => (
                                            <CommentItem key={comment._id} comment={comment} postId={id} />
                                        ))
                                    )}
                                </Box>
                            </Box>
                        </Paper>
                    </Box>

                    <Sidebar />
                </Box>
            </Container>
        </Box>
    );
};

// Comment Component with Thread Lines
const CommentItem = ({ comment, postId, depth = 0 }) => {
    const { user, isAuthenticated } = useAuth();
    const [replyOpen, setReplyOpen] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [replies, setReplies] = useState(comment.replies || []);
    const [submitting, setSubmitting] = useState(false);
    const [collapsed, setCollapsed] = useState(false);

    // Thread line colors for different depths
    const threadColors = ['#0079D3', '#FF4500', '#46D160', '#FF66AC', '#FFD635', '#7193FF'];
    const threadColor = threadColors[depth % threadColors.length];

    const handleSubmitReply = async (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;

        setSubmitting(true);
        try {
            const response = await commentAPI.create({
                content: replyText,
                postId,
                parentCommentId: comment._id,
            });
            setReplies([...replies, response.data.data]);
            setReplyText('');
            setReplyOpen(false);
            toast.success('Reply added!');
        } catch (error) {
            toast.error('Failed to add reply');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Box sx={{ display: 'flex', mb: 1 }}>
            {/* Thread line and avatar column */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mr: 1.5 }}>
                <Avatar
                    component={Link}
                    to={`/user/${comment.author?._id}`}
                    src={comment.author?.avatar}
                    sx={{ width: 28, height: 28, cursor: 'pointer' }}
                >
                    {comment.author?.username?.[0]?.toUpperCase()}
                </Avatar>
                {/* Clickable thread line */}
                {(replies.length > 0 || depth > 0) && !collapsed && (
                    <Box
                        onClick={() => setCollapsed(true)}
                        sx={{
                            width: 2,
                            flex: 1,
                            bgcolor: threadColor,
                            mt: 0.5,
                            cursor: 'pointer',
                            borderRadius: 1,
                            minHeight: 20,
                            '&:hover': {
                                bgcolor: 'primary.main',
                                width: 4,
                            },
                            transition: 'all 0.2s',
                        }}
                        title="Click to collapse thread"
                    />
                )}
            </Box>

            {/* Comment content */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
                {/* Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography
                        component={Link}
                        to={`/user/${comment.author?._id}`}
                        variant="body2"
                        fontWeight={600}
                        sx={{ textDecoration: 'none', color: 'text.primary', '&:hover': { textDecoration: 'underline' } }}
                    >
                        {comment.author?.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        • {formatDistanceToNow(comment.createdAt)}
                    </Typography>
                    {collapsed && (
                        <Button
                            size="small"
                            onClick={() => setCollapsed(false)}
                            sx={{ minWidth: 'auto', py: 0, px: 1, fontSize: '0.7rem' }}
                        >
                            [+] Expand
                        </Button>
                    )}
                </Box>

                {!collapsed && (
                    <>
                        {/* Comment text */}
                        <Typography variant="body2" sx={{ my: 0.5, whiteSpace: 'pre-wrap' }}>
                            {comment.content}
                        </Typography>

                        {/* Actions */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                            {isAuthenticated && depth < 5 && (
                                <Button
                                    size="small"
                                    onClick={() => setReplyOpen(!replyOpen)}
                                    sx={{ minWidth: 'auto', py: 0, px: 1, fontSize: '0.75rem', color: 'text.secondary' }}
                                >
                                    Reply
                                </Button>
                            )}
                            {replies.length > 0 && (
                                <Typography variant="caption" color="text.secondary">
                                    {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
                                </Typography>
                            )}
                        </Box>

                        {/* Reply form */}
                        {replyOpen && (
                            <Box
                                component="form"
                                onSubmit={handleSubmitReply}
                                sx={{
                                    mt: 1,
                                    p: 1.5,
                                    bgcolor: 'grey.50',
                                    borderRadius: 1,
                                    borderLeft: `3px solid ${threadColor}`,
                                }}
                            >
                                <Typography variant="caption" color="text.secondary" gutterBottom sx={{ display: 'block', mb: 1 }}>
                                    Replying to {comment.author?.username}
                                </Typography>
                                <TextField
                                    fullWidth
                                    size="small"
                                    multiline
                                    rows={2}
                                    placeholder="Write a reply..."
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    sx={{ mb: 1, bgcolor: 'white' }}
                                />
                                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                                    <Button size="small" onClick={() => setReplyOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button size="small" variant="contained" type="submit" disabled={submitting || !replyText.trim()}>
                                        {submitting ? 'Posting...' : 'Reply'}
                                    </Button>
                                </Box>
                            </Box>
                        )}

                        {/* Nested replies */}
                        {replies.length > 0 && (
                            <Box sx={{ mt: 1 }}>
                                {replies.map((reply) => (
                                    <CommentItem key={reply._id} comment={reply} postId={postId} depth={depth + 1} />
                                ))}
                            </Box>
                        )}
                    </>
                )}
            </Box>
        </Box>
    );
};

export default PostDetail;
