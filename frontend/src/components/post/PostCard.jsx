import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Card,
    CardContent,
    Box,
    Typography,
    IconButton,
    Avatar,
    Chip,
    CardMedia,
} from '@mui/material';
import {
    ArrowUpward as UpvoteIcon,
    ArrowDownward as DownvoteIcon,
    ChatBubbleOutline as CommentIcon,
    Share as ShareIcon,
    BookmarkBorder as SaveIcon,
    OpenInNew as LinkIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { postAPI } from '../../services/api';
import { formatDistanceToNow, formatNumber } from '../../utils/dateUtils';
import toast from 'react-hot-toast';

const PostCard = ({ post, onVoteUpdate }) => {
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();
    const [voteScore, setVoteScore] = useState(post.voteScore || 0);
    const [userVote, setUserVote] = useState(
        post.upvotes?.includes(user?._id) ? 1 : post.downvotes?.includes(user?._id) ? -1 : 0
    );

    const handleVote = async (vote) => {
        if (!isAuthenticated) {
            toast.error('Please login to vote');
            return;
        }

        try {
            const newVote = userVote === vote ? 0 : vote;
            const response = await postAPI.vote(post._id, newVote);
            setVoteScore(response.data.data.voteScore);
            setUserVote(newVote);
            if (onVoteUpdate) {
                onVoteUpdate(post._id, response.data.data);
            }
        } catch (error) {
            toast.error('Failed to vote');
        }
    };

    const handleCardClick = () => {
        navigate(`/post/${post._id}`);
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.origin + `/post/${post._id}`);
        toast.success('Link copied!');
    };

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    return (
        <Card
            sx={{
                display: 'flex',
                mb: 2,
                cursor: 'pointer',
                transition: 'border-color 0.2s',
                '&:hover': {
                    borderColor: 'grey.500',
                },
            }}
        >
            {/* Vote Column */}
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    p: 1.5,
                    background: (theme) => theme.palette.mode === 'dark'
                        ? 'linear-gradient(180deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.05) 100%)'
                        : 'linear-gradient(180deg, rgba(139, 92, 246, 0.08) 0%, rgba(6, 182, 212, 0.03) 100%)',
                    minWidth: 50,
                    borderRight: (theme) => `1px solid ${theme.palette.divider}`,
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <IconButton
                    size="small"
                    onClick={() => handleVote(1)}
                    sx={{
                        color: userVote === 1 ? 'primary.main' : 'grey.500',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            color: 'primary.main',
                            bgcolor: 'rgba(139, 92, 246, 0.15)',
                            transform: 'scale(1.15)',
                        },
                    }}
                >
                    <UpvoteIcon />
                </IconButton>
                <Typography
                    variant="body2"
                    fontWeight={700}
                    sx={{
                        color: userVote === 1 ? 'primary.main' : userVote === -1 ? 'secondary.main' : 'text.primary',
                        background: userVote !== 0
                            ? 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)'
                            : 'none',
                        backgroundClip: userVote !== 0 ? 'text' : 'unset',
                        WebkitBackgroundClip: userVote !== 0 ? 'text' : 'unset',
                        WebkitTextFillColor: userVote !== 0 ? 'transparent' : 'unset',
                        py: 0.5,
                    }}
                >
                    {formatNumber(voteScore)}
                </Typography>
                <IconButton
                    size="small"
                    onClick={() => handleVote(-1)}
                    sx={{
                        color: userVote === -1 ? 'secondary.main' : 'grey.500',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            color: 'secondary.main',
                            bgcolor: 'rgba(6, 182, 212, 0.15)',
                            transform: 'scale(1.15)',
                        },
                    }}
                >
                    <DownvoteIcon />
                </IconButton>
            </Box>

            {/* Content */}
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }} onClick={handleCardClick}>
                {/* Header */}
                <CardContent sx={{ pb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, gap: 0.5 }}>
                        <Avatar
                            component={Link}
                            to={`/r/${post.community?._id}`}
                            src={post.community?.icon}
                            sx={{ width: 20, height: 20, mr: 0.5 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {post.community?.name?.[0]?.toUpperCase()}
                        </Avatar>
                        <Typography
                            component={Link}
                            to={`/r/${post.community?._id}`}
                            variant="caption"
                            fontWeight={700}
                            sx={{
                                textDecoration: 'none',
                                color: 'text.primary',
                                '&:hover': { textDecoration: 'underline' },
                            }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            r/{post.community?.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            •
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Posted by{' '}
                            <Box
                                component={Link}
                                to={`/user/${post.author?._id}`}
                                sx={{
                                    textDecoration: 'none',
                                    color: 'inherit',
                                    '&:hover': { textDecoration: 'underline' },
                                }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                u/{post.author?.username}
                            </Box>
                            {' '}{formatDistanceToNow(post.createdAt)}
                        </Typography>
                        {post.isPinned && (
                            <Chip label="Pinned" size="small" color="success" sx={{ ml: 1, height: 20 }} />
                        )}
                    </Box>

                    {/* Title */}
                    <Typography variant="h6" sx={{ fontWeight: 500, mb: 1, lineHeight: 1.3 }}>
                        {post.title}
                    </Typography>

                    {/* Content Preview */}
                    {post.type === 'text' && post.content && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                            }}
                        >
                            {post.content}
                        </Typography>
                    )}

                    {/* Link */}
                    {post.type === 'link' && post.linkUrl && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <LinkIcon fontSize="small" color="primary" />
                            <Typography
                                component="a"
                                href={post.linkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                variant="body2"
                                color="primary"
                                sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                {new URL(post.linkUrl).hostname}
                            </Typography>
                        </Box>
                    )}
                </CardContent>

                {/* Media */}
                {post.type === 'image' && post.mediaUrl && (
                    <CardMedia
                        component="img"
                        image={`${API_URL.replace('/api', '')}${post.mediaUrl}`}
                        alt={post.title}
                        sx={{
                            maxHeight: 512,
                            objectFit: 'contain',
                            bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.3)' : 'grey.100',
                        }}
                    />
                )}

                {post.type === 'video' && post.mediaUrl && (
                    <Box sx={{ bgcolor: 'grey.900', display: 'flex', justifyContent: 'center' }}>
                        <video
                            src={`${API_URL.replace('/api', '')}${post.mediaUrl}`}
                            controls
                            style={{ maxHeight: 512, maxWidth: '100%' }}
                            onClick={(e) => e.stopPropagation()}
                        />
                    </Box>
                )}

                {/* Actions */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        px: 2,
                        py: 1.5,
                        gap: 0.5,
                        borderTop: (theme) => `1px solid ${theme.palette.divider}`,
                        background: (theme) => theme.palette.mode === 'dark'
                            ? 'rgba(139, 92, 246, 0.03)'
                            : 'rgba(139, 92, 246, 0.02)',
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            px: 1.5,
                            py: 0.75,
                            borderRadius: 2,
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                background: (theme) => theme.palette.mode === 'dark'
                                    ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(6, 182, 212, 0.1) 100%)'
                                    : 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.05) 100%)',
                                '& .MuiSvgIcon-root': { color: 'primary.main' },
                                '& .MuiTypography-root': { color: 'primary.main' },
                            },
                            cursor: 'pointer',
                        }}
                        onClick={handleCardClick}
                    >
                        <CommentIcon fontSize="small" sx={{ color: 'text.secondary', transition: 'color 0.2s' }} />
                        <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ transition: 'color 0.2s' }}>
                            {formatNumber(post.commentCount || 0)} Comments
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            px: 1.5,
                            py: 0.75,
                            borderRadius: 2,
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                background: (theme) => theme.palette.mode === 'dark'
                                    ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(6, 182, 212, 0.1) 100%)'
                                    : 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.05) 100%)',
                                '& .MuiSvgIcon-root': { color: 'secondary.main' },
                                '& .MuiTypography-root': { color: 'secondary.main' },
                            },
                            cursor: 'pointer',
                        }}
                        onClick={handleShare}
                    >
                        <ShareIcon fontSize="small" sx={{ color: 'text.secondary', transition: 'color 0.2s' }} />
                        <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ transition: 'color 0.2s' }}>
                            Share
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            px: 1.5,
                            py: 0.75,
                            borderRadius: 2,
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                background: (theme) => theme.palette.mode === 'dark'
                                    ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(6, 182, 212, 0.1) 100%)'
                                    : 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.05) 100%)',
                                '& .MuiSvgIcon-root': { color: 'warning.main' },
                                '& .MuiTypography-root': { color: 'warning.main' },
                            },
                            cursor: 'pointer',
                        }}
                    >
                        <SaveIcon fontSize="small" sx={{ color: 'text.secondary', transition: 'color 0.2s' }} />
                        <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ transition: 'color 0.2s' }}>
                            Save
                        </Typography>
                    </Box>
                </Box>
            </Box>
        </Card>
    );
};

export default PostCard;
