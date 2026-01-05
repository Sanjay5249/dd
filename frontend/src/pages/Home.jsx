import { useState, useEffect } from 'react';
import { Box, Container, Typography, Tabs, Tab, CircularProgress, Button, Paper, Avatar } from '@mui/material';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { postAPI, communityAPI, getAvatarUrl } from '../services/api';
import PostCard from '../components/post/PostCard';
import Footer from '../components/common/Footer';
import toast from 'react-hot-toast';
import {
    TrendingUp as TrendingIcon,
    Groups as GroupsIcon,
} from '@mui/icons-material';

const Home = () => {
    const { isAuthenticated, user } = useAuth();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('new');
    const [recommendedCommunities, setRecommendedCommunities] = useState([]);
    const [trendingCommunities, setTrendingCommunities] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // Always fetch posts - if authenticated, try feed first, fallback to all posts
                let postsRes;
                if (isAuthenticated) {
                    postsRes = await postAPI.getFeed({ sort: sortBy });
                    // If feed is empty, get all posts instead
                    if (!postsRes.data.data || postsRes.data.data.length === 0) {
                        postsRes = await postAPI.getAll({ sort: sortBy, limit: 20 });
                    }
                } else {
                    postsRes = await postAPI.getAll({ sort: sortBy, limit: 20 });
                }

                const [communitiesRes] = await Promise.all([
                    communityAPI.getAll({ sort: 'memberCount', limit: 8 }),
                ]);

                setPosts(postsRes.data.data || []);
                const communities = communitiesRes.data.data || [];
                setRecommendedCommunities(communities.slice(0, 4));
                setTrendingCommunities(communities.slice(0, 5));
            } catch (error) {
                console.error('Failed to fetch posts:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [isAuthenticated, sortBy]);

    const handleJoinCommunity = async (id) => {
        if (!isAuthenticated) {
            toast.error('Please login to join');
            return;
        }
        try {
            await communityAPI.join(id);
            toast.success('Joined community!');
            // Update local state
            setRecommendedCommunities(prev =>
                prev.map(c => c._id === id ? { ...c, memberCount: c.memberCount + 1, joined: true } : c)
            );
            setTrendingCommunities(prev =>
                prev.map(c => c._id === id ? { ...c, memberCount: c.memberCount + 1, joined: true } : c)
            );
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to join');
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ bgcolor: 'background.default', flex: 1, py: 3 }}>
                <Container maxWidth="xl">
                    <Box sx={{ display: 'flex', gap: 3 }}>
                        {/* Main Content */}
                        <Box sx={{ flex: 1, minWidth: 0, maxWidth: 680 }}>
                            {/* Sort Tabs */}
                            <Paper sx={{ mb: 2 }}>
                                <Tabs
                                    value={sortBy}
                                    onChange={(e, v) => setSortBy(v)}
                                    sx={{ minHeight: 48 }}
                                >
                                    <Tab label="New" value="new" />
                                    <Tab label="Hot" value="hot" />
                                    <Tab label="Top" value="top" />
                                </Tabs>
                            </Paper>

                            {/* Create Post Prompt */}
                            {isAuthenticated && (
                                <Paper
                                    component={Link}
                                    to="/submit"
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 2,
                                        p: 2,
                                        mb: 2,
                                        textDecoration: 'none',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        transition: 'all 0.3s ease',
                                        '&::before': {
                                            content: '""',
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            height: '3px',
                                            background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
                                            opacity: 0,
                                            transition: 'opacity 0.3s ease',
                                        },
                                        '&:hover': {
                                            transform: 'translateY(-2px)',
                                            boxShadow: (theme) => theme.palette.mode === 'dark'
                                                ? '0 8px 25px rgba(139, 92, 246, 0.2)'
                                                : '0 8px 25px rgba(139, 92, 246, 0.15)',
                                            '&::before': {
                                                opacity: 1,
                                            },
                                        },
                                    }}
                                >
                                    <Avatar
                                        src={getAvatarUrl(user?.avatar)}
                                        sx={{
                                            width: 40,
                                            height: 40,
                                            background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                        }}
                                    >
                                        {user?.username?.[0]?.toUpperCase()}
                                    </Avatar>
                                    <Box
                                        sx={{
                                            flex: 1,
                                            py: 1.25,
                                            px: 2,
                                            borderRadius: 3,
                                            bgcolor: (theme) => theme.palette.mode === 'dark'
                                                ? 'rgba(139, 92, 246, 0.08)'
                                                : 'rgba(139, 92, 246, 0.05)',
                                            color: 'text.secondary',
                                            fontSize: '0.95rem',
                                            border: '1px solid',
                                            borderColor: 'divider',
                                        }}
                                    >
                                        ✨ Create a new post...
                                    </Box>
                                </Paper>
                            )}


                            {/* Posts */}
                            {loading ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                                    <CircularProgress />
                                </Box>
                            ) : posts.length === 0 ? (
                                <Paper sx={{ textAlign: 'center', py: 8 }}>
                                    <Typography variant="h6" color="text.secondary" gutterBottom>
                                        {isAuthenticated ? 'No posts in your feed yet' : 'No posts yet'}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" mb={2}>
                                        {isAuthenticated
                                            ? 'Join some communities to see posts here!'
                                            : 'Be the first to create a post!'}
                                    </Typography>
                                    <Button
                                        component={Link}
                                        to={isAuthenticated ? '/communities' : '/register'}
                                        variant="contained"
                                    >
                                        {isAuthenticated ? 'Browse Communities' : 'Sign Up'}
                                    </Button>
                                </Paper>
                            ) : (
                                posts.map((post) => (
                                    <PostCard key={post._id} post={post} />
                                ))
                            )}
                        </Box>

                        {/* Right Sidebar - Trending Communities */}
                        <Box
                            sx={{
                                width: 320,
                                flexShrink: 0,
                                display: { xs: 'none', lg: 'block' },
                            }}
                        >
                            <Paper
                                sx={{
                                    p: 2.5,
                                    position: 'sticky',
                                    top: 20,
                                    borderRadius: 3,
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                    <TrendingIcon sx={{ color: 'primary.main' }} />
                                    <Typography variant="h6" fontWeight={700}>
                                        Trending Communities
                                    </Typography>
                                </Box>

                                {trendingCommunities.map((community, index) => (
                                    <Box
                                        key={community._id}
                                        component={Link}
                                        to={`/r/${community._id}`}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 2,
                                            py: 1.5,
                                            px: 1.5,
                                            mx: -1.5,
                                            borderRadius: 2,
                                            textDecoration: 'none',
                                            color: 'inherit',
                                            transition: 'all 0.2s ease',
                                            '&:hover': {
                                                bgcolor: (theme) => theme.palette.mode === 'dark'
                                                    ? 'rgba(139, 92, 246, 0.12)'
                                                    : 'rgba(139, 92, 246, 0.08)',
                                            },
                                        }}
                                    >
                                        <Typography
                                            sx={{
                                                fontWeight: 700,
                                                color: 'text.secondary',
                                                width: 20,
                                            }}
                                        >
                                            {index + 1}
                                        </Typography>
                                        <Avatar
                                            src={community.icon}
                                            sx={{
                                                width: 36,
                                                height: 36,
                                                background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                            }}
                                        >
                                            {community.name?.[0]?.toUpperCase()}
                                        </Avatar>
                                        <Box sx={{ flex: 1, minWidth: 0 }}>
                                            <Typography
                                                variant="body2"
                                                fontWeight={600}
                                                noWrap
                                            >
                                                r/{community.name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {community.memberCount?.toLocaleString()} members
                                            </Typography>
                                        </Box>
                                    </Box>
                                ))}

                                <Button
                                    component={Link}
                                    to="/communities"
                                    variant="text"
                                    fullWidth
                                    sx={{ mt: 2 }}
                                >
                                    View All
                                </Button>
                            </Paper>

                            {/* Suggested for You */}
                            {isAuthenticated && (
                                <Paper
                                    sx={{
                                        p: 2.5,
                                        mt: 2,
                                        borderRadius: 3,
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                        <GroupsIcon sx={{ color: 'primary.main' }} />
                                        <Typography variant="subtitle1" fontWeight={700}>
                                            Suggested for you
                                        </Typography>
                                    </Box>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                        About · Help · Press · API · Jobs · Privacy · Terms
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        © 2024 Discussify
                                    </Typography>
                                </Paper>
                            )}
                        </Box>
                    </Box>
                </Container>
            </Box>
            <Footer />
        </Box>
    );
};

export default Home;
