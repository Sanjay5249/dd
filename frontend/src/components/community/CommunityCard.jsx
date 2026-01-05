import { Link } from 'react-router-dom';
import {
    Card,
    CardContent,
    Box,
    Typography,
    Avatar,
    Button,
    Chip,
} from '@mui/material';
import {
    People as PeopleIcon,
    Article as PostIcon,
} from '@mui/icons-material';
import { formatNumber } from '../../utils/dateUtils';
import { getAvatarUrl } from '../../services/api';

const CommunityCard = ({ community, showJoinButton = true, onJoin, onLeave, isMember }) => {
    return (
        <Card
            sx={{
                height: '100%',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: (theme) => theme.palette.mode === 'dark'
                        ? '0 12px 40px rgba(139, 92, 246, 0.25)'
                        : '0 12px 40px rgba(139, 92, 246, 0.15)',
                },
                '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: 'linear-gradient(90deg, #8B5CF6, #06B6D4, #8B5CF6)',
                    opacity: 0,
                    transition: 'opacity 0.3s ease',
                },
                '&:hover::before': {
                    opacity: 1,
                },
            }}
        >
            {/* Banner */}
            <Box
                sx={{
                    height: 90,
                    background: community.banner
                        ? `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.5) 100%), url(${community.banner})`
                        : 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative',
                    '&::after': {
                        content: '""',
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '50%',
                        background: (theme) => theme.palette.mode === 'dark'
                            ? 'linear-gradient(180deg, transparent 0%, rgba(18,18,42,0.9) 100%)'
                            : 'linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.9) 100%)',
                    },
                }}
            />

            <CardContent sx={{ pt: 0, position: 'relative' }}>
                {/* Icon */}
                <Avatar
                    src={getAvatarUrl(community.icon)}
                    sx={{
                        width: 64,
                        height: 64,
                        border: '4px solid',
                        borderColor: (theme) => theme.palette.mode === 'dark'
                            ? 'rgba(139, 92, 246, 0.3)'
                            : 'rgba(255,255,255,1)',
                        mt: -5,
                        mb: 1.5,
                        background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                        fontSize: 28,
                        fontWeight: 700,
                        boxShadow: '0 4px 20px rgba(139, 92, 246, 0.4)',
                    }}
                >
                    {community.name?.[0]?.toUpperCase()}
                </Avatar>

                {/* Name */}
                <Typography
                    component={Link}
                    to={`/r/${community._id}`}
                    variant="h6"
                    fontWeight={700}
                    sx={{
                        textDecoration: 'none',
                        color: 'text.primary',
                        display: 'block',
                        transition: 'color 0.2s ease',
                        '&:hover': {
                            color: 'primary.main',
                            textDecoration: 'none',
                        },
                    }}
                >
                    r/{community.name}
                </Typography>

                {/* Description */}
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        mt: 0.5,
                        mb: 2,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        minHeight: 40,
                        lineHeight: 1.5,
                    }}
                >
                    {community.description}
                </Typography>

                {/* Stats */}
                <Box
                    sx={{
                        display: 'flex',
                        gap: 2,
                        mb: 2,
                        p: 1.5,
                        borderRadius: 2,
                        background: (theme) => theme.palette.mode === 'dark'
                            ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(6, 182, 212, 0.05) 100%)'
                            : 'linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(6, 182, 212, 0.02) 100%)',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <PeopleIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                        <Box>
                            <Typography variant="subtitle2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                                {formatNumber(community.memberCount || 0)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1 }}>
                                Members
                            </Typography>
                        </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <PostIcon sx={{ fontSize: 18, color: 'secondary.main' }} />
                        <Box>
                            <Typography variant="subtitle2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                                {formatNumber(community.postCount || 0)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1 }}>
                                Posts
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                {/* View Community Button */}
                <Button
                    component={Link}
                    to={`/r/${community._id}`}
                    variant="outlined"
                    fullWidth
                    sx={{
                        py: 1,
                        mb: 1,
                        fontWeight: 600,
                        borderWidth: 2,
                        '&:hover': {
                            borderWidth: 2,
                        },
                    }}
                >
                    View Community
                </Button>

                {/* Join Button */}
                {showJoinButton && (
                    isMember ? (
                        <Button
                            variant="outlined"
                            fullWidth
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onLeave?.(community._id);
                            }}
                            sx={{
                                borderWidth: 2,
                                py: 1,
                                fontWeight: 600,
                                '&:hover': {
                                    borderWidth: 2,
                                    background: (theme) => theme.palette.mode === 'dark'
                                        ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(6, 182, 212, 0.08) 100%)'
                                        : 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(6, 182, 212, 0.05) 100%)',
                                },
                            }}
                        >
                            ✓ Joined
                        </Button>
                    ) : (
                        <Button
                            variant="contained"
                            fullWidth
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onJoin?.(community._id);
                            }}
                            sx={{
                                py: 1,
                                fontWeight: 600,
                                background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #7C3AED 0%, #0891B2 100%)',
                                    boxShadow: '0 6px 25px rgba(139, 92, 246, 0.5)',
                                    transform: 'translateY(-2px)',
                                },
                            }}
                        >
                            Join Community
                        </Button>
                    )
                )}
            </CardContent>
        </Card>
    );
};

export default CommunityCard;
