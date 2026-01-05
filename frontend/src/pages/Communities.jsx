import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Grid,
    TextField,
    CircularProgress,
    Button,
    Paper,
    Tabs,
    Tab,
    Chip,
    Avatar,
    Fade,
    Card,
    CardContent,
} from '@mui/material';
import {
    Search as SearchIcon,
    Add as AddIcon,
    People as PeopleIcon,
    Article as PostIcon,
    Star as StarIcon,
    Recommend as RecommendIcon,
    Favorite as FavoriteIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { communityAPI, getAvatarUrl } from '../services/api';
import CommunityCard from '../components/community/CommunityCard';
import AnimatedOrbs from '../components/common/AnimatedOrbs';
import Footer from '../components/common/Footer';
import toast from 'react-hot-toast';

const Communities = () => {
    const { isAuthenticated, user } = useAuth();
    const [communities, setCommunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [mainTab, setMainTab] = useState(1); // 0: My Communities, 1: Popular, 2: Recommended

    useEffect(() => {
        const fetchCommunities = async () => {
            try {
                setLoading(true);
                const response = await communityAPI.getAll({
                    search: search || undefined,
                    sort: mainTab === 2 ? 'createdAt' : 'memberCount',
                });
                setCommunities(response.data.data || []);
            } catch (error) {
                console.error('Failed to fetch communities:', error);
            } finally {
                setLoading(false);
            }
        };

        const debounce = setTimeout(fetchCommunities, 300);
        return () => clearTimeout(debounce);
    }, [search, mainTab]);

    const handleJoin = async (id) => {
        if (!isAuthenticated) {
            toast.error('Please login to join');
            return;
        }
        try {
            await communityAPI.join(id);
            toast.success('Joined community!');
            setCommunities(prev =>
                prev.map(c => c._id === id ? { ...c, memberCount: c.memberCount + 1, joined: true } : c)
            );
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to join');
        }
    };

    const handleLeave = async (id) => {
        try {
            await communityAPI.leave(id);
            toast.success('Left community');
            setCommunities(prev =>
                prev.map(c => c._id === id ? { ...c, memberCount: c.memberCount - 1, joined: false } : c)
            );
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to leave');
        }
    };

    // Get user's communities
    const myCommunities = user?.joinedCommunities || [];
    const popularCommunities = [...communities].sort((a, b) => (b.memberCount || 0) - (a.memberCount || 0));
    const recommendedCommunities = communities.filter(
        c => !myCommunities.some(mc => (mc._id || mc) === c._id)
    ).slice(0, 10);

    // Community Card Component for My Communities section
    const MyCommunityCard = ({ community }) => (
        <Card
            component={Link}
            to={`/r/${community._id || community}`}
            sx={{
                height: '100%',
                textDecoration: 'none',
                color: 'inherit',
                position: 'relative',
                overflow: 'hidden',
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: (theme) => theme.palette.mode === 'dark'
                        ? '0 12px 40px rgba(139, 92, 246, 0.25)'
                        : '0 12px 40px rgba(139, 92, 246, 0.15)',
                },
            }}
        >
            {/* Banner - Uses community icon as main image */}
            <Box
                sx={{
                    height: 160,
                    background: community.icon
                        ? `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.4) 100%), url(${getAvatarUrl(community.icon)})`
                        : community.banner
                            ? `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.4) 100%), url(${getAvatarUrl(community.banner)})`
                            : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative',
                }}
            >
                {/* Small Avatar in corner */}
                <Avatar
                    src={getAvatarUrl(community.icon)}
                    sx={{
                        width: 48,
                        height: 48,
                        position: 'absolute',
                        bottom: -24,
                        left: 16,
                        border: '3px solid',
                        borderColor: 'background.paper',
                        background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                        fontSize: 20,
                        fontWeight: 700,
                        boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                    }}
                >
                    {(community.name || 'C')?.[0]?.toUpperCase()}
                </Avatar>
            </Box>

            <CardContent sx={{ pt: 2 }}>
                {/* Name */}
                <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>
                    {community.name || 'Community'}
                </Typography>

                {/* Description */}
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        mb: 2,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        minHeight: 40,
                    }}
                >
                    {community.description || 'No description'}
                </Typography>

                {/* Stats */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <PeopleIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                            {(community.memberCount || 0).toLocaleString()} members
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <PostIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                            {(community.postCount || 0).toLocaleString()} posts
                        </Typography>
                    </Box>
                </Box>

                {/* Category Tag */}
                {community.category && (
                    <Chip
                        label={community.category}
                        size="small"
                        sx={{
                            background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                            color: 'white',
                            fontWeight: 600,
                        }}
                    />
                )}
            </CardContent>
        </Card>
    );

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <AnimatedOrbs variant="subtle" />

            {/* Hero Section */}
            <Box
                sx={{
                    background: (theme) => theme.palette.mode === 'dark'
                        ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(6, 182, 212, 0.1) 50%, rgba(236, 72, 153, 0.08) 100%)'
                        : 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(6, 182, 212, 0.05) 50%, rgba(236, 72, 153, 0.03) 100%)',
                    pt: 6,
                    pb: 4,
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 3, mb: 4 }}>
                        <Box sx={{ maxWidth: 600 }}>
                            <Typography
                                variant="h3"
                                fontWeight={800}
                                sx={{
                                    background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 50%, #EC4899 100%)',
                                    backgroundClip: 'text',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    mb: 1,
                                }}
                            >
                                Communities
                            </Typography>
                            <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 400 }}>
                                Discover and join communities that match your interests
                            </Typography>
                        </Box>

                        {isAuthenticated && (
                            <Button
                                component={Link}
                                to="/create-community"
                                variant="contained"
                                startIcon={<AddIcon />}
                                sx={{
                                    px: 3,
                                    py: 1.5,
                                    background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                    boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)',
                                }}
                            >
                                Create Community
                            </Button>
                        )}
                    </Box>

                    {/* Stats Cards */}
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                        <Grid item xs={6} sm={3}>
                            <Paper
                                sx={{
                                    p: 2,
                                    textAlign: 'center',
                                    background: (theme) => theme.palette.mode === 'dark'
                                        ? 'rgba(139, 92, 246, 0.1)'
                                        : 'rgba(139, 92, 246, 0.05)',
                                    border: '1px solid',
                                    borderColor: 'rgba(139, 92, 246, 0.2)',
                                }}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                    <Typography variant="body2" color="text.secondary">My Communities</Typography>
                                    <PeopleIcon sx={{ color: 'primary.main' }} />
                                </Box>
                                <Typography variant="h4" fontWeight={800} color="primary.main">
                                    {myCommunities.length}
                                </Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                            <Paper
                                sx={{
                                    p: 2,
                                    textAlign: 'center',
                                    background: (theme) => theme.palette.mode === 'dark'
                                        ? 'rgba(6, 182, 212, 0.1)'
                                        : 'rgba(6, 182, 212, 0.05)',
                                    border: '1px solid',
                                    borderColor: 'rgba(6, 182, 212, 0.2)',
                                }}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                    <Typography variant="body2" color="text.secondary">Popular Communities</Typography>
                                    <StarIcon sx={{ color: '#06B6D4' }} />
                                </Box>
                                <Typography variant="h4" fontWeight={800} sx={{ color: '#06B6D4' }}>
                                    {communities.length}
                                </Typography>
                            </Paper>
                        </Grid>
                    </Grid>
                </Container>
            </Box>

            {/* Main Content with Tabs */}
            <Box sx={{ flex: 1, py: 4 }}>
                <Container maxWidth="lg">
                    {/* Search Bar */}
                    <Paper
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            p: 1,
                            pl: 2,
                            mb: 3,
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
                        <TextField
                            fullWidth
                            placeholder="Search communities..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            variant="standard"
                            InputProps={{
                                disableUnderline: true,
                            }}
                        />
                    </Paper>

                    {/* Main Tabs */}
                    <Tabs
                        value={mainTab}
                        onChange={(e, v) => setMainTab(v)}
                        sx={{
                            mb: 3,
                            '& .MuiTab-root': {
                                textTransform: 'none',
                                fontWeight: 600,
                                fontSize: '1rem',
                            },
                        }}
                    >
                        <Tab label="My Communities" icon={<FavoriteIcon />} iconPosition="start" disabled={!isAuthenticated} />
                        <Tab label="Popular" icon={<StarIcon />} iconPosition="start" />
                        <Tab label="Recommended" icon={<RecommendIcon />} iconPosition="start" />
                    </Tabs>

                    {/* Tab Content */}
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                            <CircularProgress size={48} />
                        </Box>
                    ) : (
                        <>
                            {/* My Communities Tab */}
                            {mainTab === 0 && isAuthenticated && (
                                <Fade in timeout={500}>
                                    <Box>
                                        {myCommunities.length === 0 ? (
                                            <Paper
                                                sx={{
                                                    p: 6,
                                                    textAlign: 'center',
                                                    borderRadius: 3,
                                                }}
                                            >
                                                <Box
                                                    sx={{
                                                        width: 80,
                                                        height: 80,
                                                        borderRadius: '50%',
                                                        background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        mx: 'auto',
                                                        mb: 3,
                                                    }}
                                                >
                                                    <PeopleIcon sx={{ fontSize: 40, color: 'white' }} />
                                                </Box>
                                                <Typography variant="h5" fontWeight={700} gutterBottom>
                                                    You haven't joined any communities yet
                                                </Typography>
                                                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                                                    Explore and join communities to see them here!
                                                </Typography>
                                                <Button
                                                    variant="contained"
                                                    onClick={() => setMainTab(1)}
                                                    sx={{
                                                        background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                                    }}
                                                >
                                                    Explore Popular
                                                </Button>
                                            </Paper>
                                        ) : (
                                            <Grid container spacing={3}>
                                                {myCommunities.map((community) => (
                                                    <Grid item xs={12} sm={6} md={4} key={community._id || community}>
                                                        <MyCommunityCard community={community} />
                                                    </Grid>
                                                ))}
                                            </Grid>
                                        )}
                                    </Box>
                                </Fade>
                            )}

                            {/* Popular Tab */}
                            {mainTab === 1 && (
                                <Fade in timeout={500}>
                                    <Grid container spacing={3}>
                                        {popularCommunities.length === 0 ? (
                                            <Grid item xs={12}>
                                                <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
                                                    <Typography variant="h6" color="text.secondary">
                                                        No communities found
                                                    </Typography>
                                                </Paper>
                                            </Grid>
                                        ) : (
                                            popularCommunities.map((community) => (
                                                <Grid item xs={12} sm={6} md={4} key={community._id}>
                                                    <CommunityCard
                                                        community={community}
                                                        onJoin={handleJoin}
                                                        onLeave={handleLeave}
                                                        isMember={myCommunities.some(c => (c._id || c) === community._id)}
                                                    />
                                                </Grid>
                                            ))
                                        )}
                                    </Grid>
                                </Fade>
                            )}

                            {/* Recommended Tab */}
                            {mainTab === 2 && (
                                <Fade in timeout={500}>
                                    <Grid container spacing={3}>
                                        {recommendedCommunities.length === 0 ? (
                                            <Grid item xs={12}>
                                                <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
                                                    <Box
                                                        sx={{
                                                            width: 80,
                                                            height: 80,
                                                            borderRadius: '50%',
                                                            background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            mx: 'auto',
                                                            mb: 3,
                                                        }}
                                                    >
                                                        <RecommendIcon sx={{ fontSize: 40, color: 'white' }} />
                                                    </Box>
                                                    <Typography variant="h6" color="text.secondary" gutterBottom>
                                                        {isAuthenticated
                                                            ? "You've joined all available communities!"
                                                            : "Sign in to get personalized recommendations"}
                                                    </Typography>
                                                    {!isAuthenticated && (
                                                        <Button
                                                            component={Link}
                                                            to="/login"
                                                            variant="contained"
                                                            sx={{
                                                                mt: 2,
                                                                background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                                            }}
                                                        >
                                                            Sign In
                                                        </Button>
                                                    )}
                                                </Paper>
                                            </Grid>
                                        ) : (
                                            recommendedCommunities.map((community) => (
                                                <Grid item xs={12} sm={6} md={4} key={community._id}>
                                                    <CommunityCard
                                                        community={community}
                                                        onJoin={handleJoin}
                                                        onLeave={handleLeave}
                                                        isMember={false}
                                                    />
                                                </Grid>
                                            ))
                                        )}
                                    </Grid>
                                </Fade>
                            )}
                        </>
                    )}
                </Container>
            </Box>
            <Footer />
        </Box>
    );
};

export default Communities;
