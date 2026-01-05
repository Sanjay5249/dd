import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    Box,
    Container,
    Paper,
    Typography,
    Avatar,
    Button,
    Tabs,
    Tab,
    Grid,
    CircularProgress,
    Divider,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Chip,
} from '@mui/material';
import {
    CameraAlt as CameraIcon,
    Cake as CakeIcon,
    Star as KarmaIcon,
    Create as PostIcon,
    Comment as CommentIcon,
    ThumbUp as UpvoteIcon,
    ThumbDown as DownvoteIcon,
    Groups as CommunityIcon,
    History as ActivityIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { authAPI, postAPI, commentAPI, getAvatarUrl } from '../services/api';
import PostCard from '../components/post/PostCard';
import AnimatedOrbs from '../components/common/AnimatedOrbs';
import Footer from '../components/common/Footer';
import { formatDistanceToNow } from '../utils/dateUtils';
import toast from 'react-hot-toast';

const Profile = () => {
    const { id } = useParams();
    const { user: currentUser, updateUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState(0);
    const [avatarDialog, setAvatarDialog] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [activity, setActivity] = useState([]);

    const isOwnProfile = currentUser && (!id || id === currentUser._id);
    const userId = id || currentUser?._id;

    useEffect(() => {
        const fetchProfile = async () => {
            if (!userId) return;
            try {
                setLoading(true);
                const [userRes, postsRes, commentsRes] = await Promise.all([
                    authAPI.getUser(userId),
                    postAPI.getAll({ author: userId, limit: 20 }),
                    commentAPI.getByUser(userId, { limit: 20 }),
                ]);
                setProfile(userRes.data.data);
                const userPosts = postsRes.data.data || [];
                const userComments = commentsRes.data.data || [];
                setPosts(userPosts);

                // Generate activity from posts
                const postActivity = userPosts.map(post => ({
                    type: 'post',
                    title: `Created a post: "${post.title}"`,
                    community: post.community?.name,
                    date: post.createdAt,
                    link: `/post/${post._id}`,
                    votes: post.upvotes - post.downvotes,
                    commentCount: post.commentCount || 0,
                }));

                // Generate activity from comments
                const commentActivity = userComments.map(comment => ({
                    type: 'comment',
                    title: `Commented on: "${comment.post?.title || 'a post'}"`,
                    content: comment.content.length > 100
                        ? comment.content.substring(0, 100) + '...'
                        : comment.content,
                    community: comment.post?.community?.name,
                    date: comment.createdAt,
                    link: `/post/${comment.post?._id}`,
                    votes: (comment.upvotes?.length || 0) - (comment.downvotes?.length || 0),
                }));

                // Merge and sort by date
                const allActivity = [...postActivity, ...commentActivity]
                    .sort((a, b) => new Date(b.date) - new Date(a.date));

                setActivity(allActivity);
            } catch (error) {
                console.error('Failed to fetch profile:', error);
                toast.error('Failed to load profile');
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [userId]);


    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Check file size (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            toast.error('Image size must be less than 5MB');
            return;
        }

        const formData = new FormData();
        formData.append('avatar', file);

        setUploading(true);
        try {
            const response = await authAPI.updateProfile(formData);
            setProfile(response.data.data);
            updateUser(response.data.data);
            toast.success('Avatar updated!');
            setAvatarDialog(false);
        } catch (error) {
            toast.error('Failed to update avatar');
        } finally {
            setUploading(false);
        }
    };

    const getActivityIcon = (type) => {
        switch (type) {
            case 'post': return <PostIcon color="primary" />;
            case 'comment': return <CommentIcon color="secondary" />;
            case 'upvote': return <UpvoteIcon sx={{ color: '#10B981' }} />;
            case 'downvote': return <DownvoteIcon sx={{ color: '#EF4444' }} />;
            case 'join': return <CommunityIcon color="primary" />;
            default: return <ActivityIcon />;
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!profile) {
        return (
            <Container maxWidth="md" sx={{ py: 4, textAlign: 'center' }}>
                <Typography variant="h5">User not found</Typography>
            </Container>
        );
    }

    return (
        <Box sx={{ minHeight: '100vh', position: 'relative' }}>
            <AnimatedOrbs variant="subtle" />

            {/* Profile Header */}
            <Box
                sx={{
                    background: 'linear-gradient(135deg, rgba(139,92,246,0.3) 0%, rgba(6,182,212,0.3) 100%)',
                    pt: 8,
                    pb: 12,
                    position: 'relative',
                    zIndex: 1,
                }}
            >
                <Container maxWidth="md">
                    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 3 }}>
                        <Box sx={{ position: 'relative' }}>
                            <Avatar
                                src={getAvatarUrl(profile.avatar)}
                                sx={{
                                    width: 120,
                                    height: 120,
                                    border: '4px solid',
                                    borderColor: 'background.paper',
                                    fontSize: 48,
                                    background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                }}
                            >
                                {profile.username?.[0]?.toUpperCase()}
                            </Avatar>
                            {isOwnProfile && (
                                <IconButton
                                    onClick={() => setAvatarDialog(true)}
                                    sx={{
                                        position: 'absolute',
                                        bottom: 0,
                                        right: 0,
                                        bgcolor: 'primary.main',
                                        color: 'white',
                                        '&:hover': { bgcolor: 'primary.dark' },
                                    }}
                                    size="small"
                                >
                                    <CameraIcon fontSize="small" />
                                </IconButton>
                            )}
                        </Box>
                        <Box sx={{ pb: 1 }}>
                            <Typography variant="h4" fontWeight={700} color="white">
                                u/{profile.username}
                            </Typography>
                            {profile.bio && (
                                <Typography variant="body1" color="rgba(255,255,255,0.8)" sx={{ mt: 1 }}>
                                    {profile.bio}
                                </Typography>
                            )}
                        </Box>
                    </Box>
                </Container>
            </Box>

            {/* Stats Card */}
            <Container maxWidth="md" sx={{ mt: -6, position: 'relative', zIndex: 2 }}>
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Grid container spacing={4}>
                        <Grid item xs={4}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                    <KarmaIcon color="primary" />
                                    <Typography variant="h5" fontWeight={700}>
                                        {profile.karma || 0}
                                    </Typography>
                                </Box>
                                <Typography variant="body2" color="text.secondary">
                                    Karma
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={4}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="h5" fontWeight={700}>
                                    {posts.length}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Posts
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={4}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                    <CakeIcon color="primary" />
                                    <Typography variant="h5" fontWeight={700}>
                                        {formatDistanceToNow(profile.createdAt)}
                                    </Typography>
                                </Box>
                                <Typography variant="body2" color="text.secondary">
                                    Member Since
                                </Typography>
                            </Box>
                        </Grid>
                    </Grid>

                    {isOwnProfile && (
                        <>
                            <Divider sx={{ my: 3 }} />
                            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                                <Button component={Link} to="/settings" variant="outlined">
                                    Edit Profile
                                </Button>
                                <Button component={Link} to="/settings/password" variant="outlined">
                                    Change Password
                                </Button>
                            </Box>
                        </>
                    )}
                </Paper>

                {/* Tabs */}
                <Paper sx={{ mb: 3 }}>
                    <Tabs value={tab} onChange={(e, v) => setTab(v)}>
                        <Tab label="Posts" />
                        <Tab label="Activity" icon={<ActivityIcon sx={{ fontSize: 18 }} />} iconPosition="start" />
                        <Tab label="Communities" />
                    </Tabs>
                </Paper>

                {/* Posts Tab */}
                {tab === 0 && (
                    <Box>
                        {posts.length === 0 ? (
                            <Paper sx={{ p: 4, textAlign: 'center' }}>
                                <Typography color="text.secondary">No posts yet</Typography>
                            </Paper>
                        ) : (
                            posts.map((post) => <PostCard key={post._id} post={post} />)
                        )}
                    </Box>
                )}

                {/* Activity Tab */}
                {tab === 1 && (
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <ActivityIcon color="primary" />
                            Recent Activity
                        </Typography>
                        {activity.length === 0 ? (
                            <Typography color="text.secondary">No activity yet</Typography>
                        ) : (
                            <List>
                                {activity.map((item, index) => (
                                    <ListItem
                                        key={index}
                                        component={Link}
                                        to={item.link}
                                        sx={{
                                            borderRadius: 2,
                                            mb: 1,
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
                                        <ListItemIcon>
                                            {getActivityIcon(item.type)}
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={item.title}
                                            secondary={
                                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                                    {item.content && (
                                                        <Typography
                                                            variant="body2"
                                                            color="text.secondary"
                                                            sx={{
                                                                fontStyle: 'italic',
                                                                bgcolor: (theme) => theme.palette.mode === 'dark'
                                                                    ? 'rgba(255,255,255,0.05)'
                                                                    : 'rgba(0,0,0,0.03)',
                                                                p: 1,
                                                                borderRadius: 1,
                                                                borderLeft: '2px solid',
                                                                borderColor: 'primary.main',
                                                            }}
                                                        >
                                                            "{item.content}"
                                                        </Typography>
                                                    )}
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                                        {item.community && (
                                                            <Chip
                                                                label={`r/${item.community}`}
                                                                size="small"
                                                                sx={{ height: 20, fontSize: '0.7rem' }}
                                                            />
                                                        )}
                                                        <Typography variant="caption" color="text.secondary">
                                                            {formatDistanceToNow(item.date)}
                                                        </Typography>
                                                        {item.votes !== undefined && (
                                                            <Chip
                                                                label={`${item.votes > 0 ? '+' : ''}${item.votes} votes`}
                                                                size="small"
                                                                color={item.votes > 0 ? 'success' : item.votes < 0 ? 'error' : 'default'}
                                                                sx={{ height: 20, fontSize: '0.7rem' }}
                                                            />
                                                        )}
                                                        {item.commentCount > 0 && (
                                                            <Chip
                                                                label={`${item.commentCount} comments`}
                                                                size="small"
                                                                sx={{ height: 20, fontSize: '0.7rem' }}
                                                            />
                                                        )}
                                                    </Box>
                                                </Box>
                                            }
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        )}
                    </Paper>
                )}

                {/* Communities Tab */}
                {tab === 2 && (
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Joined Communities
                        </Typography>
                        {profile.joinedCommunities?.length === 0 ? (
                            <Typography color="text.secondary">Not a member of any communities yet</Typography>
                        ) : (
                            <Grid container spacing={2}>
                                {profile.joinedCommunities?.map((community) => (
                                    <Grid item xs={12} sm={6} key={community._id}>
                                        <Box
                                            component={Link}
                                            to={`/r/${community._id}`}
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 2,
                                                p: 2,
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
                                            <Avatar
                                                src={community.icon}
                                                sx={{
                                                    background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                                }}
                                            >
                                                {community.name?.[0]?.toUpperCase()}
                                            </Avatar>
                                            <Box>
                                                <Typography fontWeight={600}>r/{community.name}</Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {community.memberCount} members
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>
                        )}
                    </Paper>
                )}
            </Container>

            {/* Avatar Upload Dialog */}
            <Dialog open={avatarDialog} onClose={() => setAvatarDialog(false)}>
                <DialogTitle>Update Profile Picture</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Maximum file size: 5MB
                    </Typography>
                    <Button variant="outlined" component="label" fullWidth disabled={uploading}>
                        {uploading ? 'Uploading...' : 'Choose Image'}
                        <input type="file" hidden accept="image/*" onChange={handleAvatarUpload} />
                    </Button>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setAvatarDialog(false)}>Cancel</Button>
                </DialogActions>
            </Dialog>

            <Footer />
        </Box >
    );
};

export default Profile;
