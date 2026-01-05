import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    Box,
    Typography,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    ListItemButton,
    Avatar,
    Button,
    Divider,
    Paper,
    CircularProgress,
} from '@mui/material';
import {
    Home as HomeIcon,
    Whatshot as PopularIcon,
    NewReleases as NewIcon,
    Add as AddIcon,
    TrendingUp as TrendingIcon,
    Groups as GroupsIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { communityAPI } from '../../services/api';

const Sidebar = () => {
    const location = useLocation();
    const { isAuthenticated, user } = useAuth();
    const [communities, setCommunities] = useState([]);
    const [popularCommunities, setPopularCommunities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCommunities = async () => {
            try {
                setLoading(true);
                if (isAuthenticated) {
                    const response = await communityAPI.getMy();
                    setCommunities(response.data.data.joined || []);
                }
                const popularRes = await communityAPI.getAll({ sort: 'memberCount', limit: 5 });
                setPopularCommunities(popularRes.data.data || []);
            } catch (error) {
                console.error('Failed to fetch communities:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCommunities();
    }, [isAuthenticated]);

    const mainLinks = [
        { to: '/home', icon: <HomeIcon />, label: 'Home' },
        { to: '/popular', icon: <PopularIcon />, label: 'Popular' },
        { to: '/new', icon: <NewIcon />, label: 'Latest' },
    ];

    return (
        <Box
            sx={{
                width: 320,
                flexShrink: 0,
                display: { xs: 'none', md: 'block' },
                position: 'sticky',
                top: 80,
                height: 'fit-content',
            }}
        >
            <Paper
                sx={{
                    overflow: 'hidden',
                    background: (theme) => theme.palette.mode === 'dark'
                        ? 'linear-gradient(145deg, rgba(18,18,42,0.95) 0%, rgba(10,10,26,0.9) 100%)'
                        : 'linear-gradient(145deg, rgba(255,255,255,0.98) 0%, rgba(245,243,255,0.95) 100%)',
                }}
            >
                {/* Main Navigation */}
                <List disablePadding sx={{ py: 1 }}>
                    {mainLinks.map((link) => (
                        <ListItem key={link.to} disablePadding>
                            <ListItemButton
                                component={Link}
                                to={link.to}
                                selected={location.pathname === link.to}
                                sx={{
                                    mx: 1,
                                    borderRadius: 2,
                                    '&.Mui-selected': {
                                        background: (theme) => theme.palette.mode === 'dark'
                                            ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(6, 182, 212, 0.12) 100%)'
                                            : 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(6, 182, 212, 0.06) 100%)',
                                        '& .MuiListItemIcon-root': {
                                            color: 'primary.main',
                                        },
                                        '& .MuiListItemText-primary': {
                                            fontWeight: 700,
                                            color: 'primary.main',
                                        },
                                    },
                                }}
                            >
                                <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>{link.icon}</ListItemIcon>
                                <ListItemText
                                    primary={link.label}
                                    primaryTypographyProps={{ fontWeight: 500 }}
                                />
                            </ListItemButton>
                        </ListItem>
                    ))}
                </List>

                <Divider sx={{ my: 1, borderColor: 'rgba(139, 92, 246, 0.1)' }} />

                {/* User's Communities */}
                {isAuthenticated && (
                    <>
                        <Box
                            sx={{
                                px: 2,
                                py: 1.5,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                background: (theme) => theme.palette.mode === 'dark'
                                    ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(6, 182, 212, 0.04) 100%)'
                                    : 'linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(6, 182, 212, 0.02) 100%)',
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <GroupsIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 0.5 }}>
                                    YOUR COMMUNITIES
                                </Typography>
                            </Box>
                            <Button
                                component={Link}
                                to="/create-community"
                                size="small"
                                startIcon={<AddIcon />}
                                sx={{
                                    minWidth: 'auto',
                                    fontSize: '0.75rem',
                                    px: 1.5,
                                    background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(6, 182, 212, 0.1) 100%)',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.25) 0%, rgba(6, 182, 212, 0.15) 100%)',
                                    },
                                }}
                            >
                                Create
                            </Button>
                        </Box>
                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                                <CircularProgress size={20} sx={{ color: 'primary.main' }} />
                            </Box>
                        ) : communities.length === 0 ? (
                            <Typography variant="body2" color="text.secondary" sx={{ px: 2, pb: 2, pt: 1 }}>
                                You haven't joined any communities yet
                            </Typography>
                        ) : (
                            <List disablePadding sx={{ py: 0.5 }}>
                                {communities.slice(0, 5).map((community) => (
                                    <ListItem key={community._id} disablePadding>
                                        <ListItemButton
                                            component={Link}
                                            to={`/r/${community._id}`}
                                            sx={{
                                                mx: 1,
                                                borderRadius: 2,
                                                py: 0.75,
                                            }}
                                        >
                                            <ListItemIcon sx={{ minWidth: 36 }}>
                                                <Avatar
                                                    src={community.icon}
                                                    sx={{
                                                        width: 28,
                                                        height: 28,
                                                        fontSize: 12,
                                                        background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                                        border: '2px solid',
                                                        borderColor: 'rgba(139, 92, 246, 0.2)',
                                                    }}
                                                >
                                                    {community.name?.[0]?.toUpperCase()}
                                                </Avatar>
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={`r/${community.name}`}
                                                primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                                            />
                                        </ListItemButton>
                                    </ListItem>
                                ))}
                            </List>
                        )}
                        <Divider sx={{ my: 1, borderColor: 'rgba(139, 92, 246, 0.1)' }} />
                    </>
                )}

                {/* Popular Communities */}
                <Box
                    sx={{
                        px: 2,
                        py: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        background: (theme) => theme.palette.mode === 'dark'
                            ? 'linear-gradient(135deg, rgba(6, 182, 212, 0.08) 0%, rgba(139, 92, 246, 0.04) 100%)'
                            : 'linear-gradient(135deg, rgba(6, 182, 212, 0.05) 0%, rgba(139, 92, 246, 0.02) 100%)',
                    }}
                >
                    <TrendingIcon sx={{ fontSize: 18, color: 'secondary.main' }} />
                    <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 0.5 }}>
                        TRENDING COMMUNITIES
                    </Typography>
                </Box>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                        <CircularProgress size={20} sx={{ color: 'secondary.main' }} />
                    </Box>
                ) : (
                    <List disablePadding sx={{ py: 0.5 }}>
                        {popularCommunities.map((community, index) => (
                            <ListItem key={community._id} disablePadding>
                                <ListItemButton
                                    component={Link}
                                    to={`/r/${community._id}`}
                                    sx={{
                                        mx: 1,
                                        borderRadius: 2,
                                        py: 0.75,
                                    }}
                                >
                                    <ListItemIcon sx={{ minWidth: 36 }}>
                                        <Avatar
                                            src={community.icon}
                                            sx={{
                                                width: 28,
                                                height: 28,
                                                fontSize: 12,
                                                background: 'linear-gradient(135deg, #06B6D4 0%, #8B5CF6 100%)',
                                                border: '2px solid',
                                                borderColor: 'rgba(6, 182, 212, 0.2)',
                                            }}
                                        >
                                            {community.name?.[0]?.toUpperCase()}
                                        </Avatar>
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={`r/${community.name}`}
                                        secondary={`${community.memberCount} members`}
                                        primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                                        secondaryTypographyProps={{ variant: 'caption' }}
                                    />
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: 'secondary.main',
                                            fontWeight: 700,
                                            opacity: 0.7,
                                        }}
                                    >
                                        #{index + 1}
                                    </Typography>
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                )}

                <Divider sx={{ my: 1, borderColor: 'rgba(139, 92, 246, 0.1)' }} />

                {/* Footer */}
                <Box
                    sx={{
                        p: 2,
                        textAlign: 'center',
                        background: (theme) => theme.palette.mode === 'dark'
                            ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(6, 182, 212, 0.02) 100%)'
                            : 'linear-gradient(135deg, rgba(139, 92, 246, 0.03) 0%, rgba(6, 182, 212, 0.01) 100%)',
                    }}
                >
                    <Typography
                        variant="caption"
                        sx={{
                            background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            fontWeight: 600,
                        }}
                    >
                        Discussify © {new Date().getFullYear()}
                    </Typography>
                </Box>
            </Paper>
        </Box>
    );
};

export default Sidebar;
