import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Paper,
    Typography,
    Avatar,
    Button,
    Tabs,
    Tab,
    CircularProgress,
    Chip,
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    IconButton,
    Divider,
    Switch,
    FormControlLabel,
} from '@mui/material';
import {
    Lock as PrivateIcon,
    Public as PublicIcon,
    Edit as EditIcon,
    PersonAdd as InviteIcon,
    Settings as SettingsIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { communityAPI, postAPI, getAvatarUrl } from '../services/api';
import PostCard from '../components/post/PostCard';
import Sidebar from '../components/common/Sidebar';
import Footer from '../components/common/Footer';
import toast from 'react-hot-toast';

const Community = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated, loadUser } = useAuth();
    const [community, setCommunity] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState(0);
    const [inviteDialog, setInviteDialog] = useState(false);
    const [editDialog, setEditDialog] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteLoading, setInviteLoading] = useState(false);
    const [editData, setEditData] = useState({ description: '', isPrivate: false });
    const [iconFile, setIconFile] = useState(null);
    const [iconPreview, setIconPreview] = useState(null);
    const [saveLoading, setSaveLoading] = useState(false);

    const isMember = user && community?.members?.some(m => m._id === user._id || m === user._id);
    const isAdmin = user && community?.admins?.some(a => a._id === user._id || a === user._id);
    const isCreator = user && community?.creator?._id === user._id;

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [commRes, postsRes] = await Promise.all([
                    communityAPI.getOne(id),
                    postAPI.getAll({ community: id }),
                ]);
                setCommunity(commRes.data.data);
                setPosts(postsRes.data.data || []);
                if (commRes.data.data) {
                    setEditData({
                        description: commRes.data.data.description || '',
                        isPrivate: commRes.data.data.isPrivate || false,
                    });
                }
            } catch (error) {
                console.error('Failed to fetch community:', error);
                toast.error('Failed to load community');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleJoin = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        try {
            await communityAPI.join(id);
            toast.success('Joined community!');
            setCommunity(prev => ({
                ...prev,
                members: [...prev.members, user],
                memberCount: prev.memberCount + 1,
            }));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to join');
        }
    };

    const handleLeave = async () => {
        try {
            await communityAPI.leave(id);
            toast.success('Left community');
            setCommunity(prev => ({
                ...prev,
                members: prev.members.filter(m => m._id !== user._id && m !== user._id),
                memberCount: prev.memberCount - 1,
            }));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to leave');
        }
    };

    const handleInvite = async () => {
        if (!inviteEmail.trim()) return;
        setInviteLoading(true);
        try {
            const response = await communityAPI.invite(id, inviteEmail);
            toast.success(response.data.message || 'Invitation sent!');
            setInviteEmail('');
            setInviteDialog(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send invitation');
        } finally {
            setInviteLoading(false);
        }
    };

    const handleEditSave = async () => {
        try {
            setSaveLoading(true);
            const formData = new FormData();
            formData.append('description', editData.description);
            formData.append('isPrivate', editData.isPrivate);
            if (iconFile) {
                formData.append('icon', iconFile);
            }
            const response = await communityAPI.update(id, formData);
            setCommunity(prev => ({ ...prev, ...response.data.data }));
            toast.success('Community updated!');
            setEditDialog(false);
            // Reset icon state
            setIconFile(null);
            setIconPreview(null);
            // Refresh user data to update joinedCommunities list
            await loadUser();
        } catch (error) {
            console.error('Update error:', error);
            toast.error('Failed to update community');
        } finally {
            setSaveLoading(false);
        }
    };

    const handleIconChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setIconFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setIconPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleEditDialogClose = () => {
        setEditDialog(false);
        setIconFile(null);
        setIconPreview(null);
    };

    const handlePromote = async (userId) => {
        try {
            await communityAPI.promote(id, userId);
            toast.success('User promoted to admin');
            setCommunity(prev => ({
                ...prev,
                admins: [...prev.admins, prev.members.find(m => m._id === userId)],
            }));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to promote');
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!community) {
        return (
            <Container maxWidth="md" sx={{ py: 4, textAlign: 'center' }}>
                <Typography variant="h5">Community not found</Typography>
            </Container>
        );
    }

    // Private community restricted view
    if (community.restricted) {
        return (
            <Container maxWidth="md" sx={{ py: 4, textAlign: 'center' }}>
                <PrivateIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h5" gutterBottom>
                    r/{community.name}
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                    This is a private community. You need an invitation to join.
                </Typography>
                <Button variant="contained" component={Link} to="/communities">
                    Browse Other Communities
                </Button>
            </Container>
        );
    }

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Banner */}
            <Box
                sx={{
                    height: 200,
                    background: community.banner
                        ? `url(${getAvatarUrl(community.banner)}) center/cover`
                        : community.icon
                            ? `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.3) 100%), url(${getAvatarUrl(community.icon)}) center/cover`
                            : 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                    backgroundSize: 'cover',
                }}
            />

            {/* Community Header */}
            <Container maxWidth="lg" sx={{ mt: -6 }}>
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
                        <Avatar
                            src={getAvatarUrl(community.icon)}
                            sx={{
                                width: 100,
                                height: 100,
                                border: '4px solid',
                                borderColor: 'background.paper',
                                fontSize: 40,
                                mt: -4,
                                background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                boxShadow: '0 4px 20px rgba(139, 92, 246, 0.4)',
                            }}
                        >
                            {community.name?.[0]?.toUpperCase()}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                                <Typography variant="h4" fontWeight={700}>
                                    r/{community.name}
                                </Typography>
                                <Chip
                                    icon={community.isPrivate ? <PrivateIcon /> : <PublicIcon />}
                                    label={community.isPrivate ? 'Private' : 'Public'}
                                    size="small"
                                />
                            </Box>
                            <Typography color="text.secondary" sx={{ mt: 1 }}>
                                {community.description}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                {community.memberCount} members
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            {isMember ? (
                                <>
                                    <Button variant="outlined" onClick={handleLeave}>
                                        Leave
                                    </Button>
                                    {isAdmin && (
                                        <>
                                            <Button
                                                variant="outlined"
                                                startIcon={<InviteIcon />}
                                                onClick={() => setInviteDialog(true)}
                                            >
                                                Invite
                                            </Button>
                                            <IconButton onClick={() => setEditDialog(true)}>
                                                <SettingsIcon />
                                            </IconButton>
                                        </>
                                    )}
                                </>
                            ) : (
                                <Button variant="contained" onClick={handleJoin}>
                                    Join
                                </Button>
                            )}
                        </Box>
                    </Box>
                </Paper>
            </Container>

            {/* Content */}
            <Box sx={{ bgcolor: 'background.default', flex: 1, py: 3 }}>
                <Container maxWidth="lg">
                    <Box sx={{ display: 'flex', gap: 3 }}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            {/* Tabs */}
                            <Paper sx={{ mb: 2 }}>
                                <Tabs value={tab} onChange={(e, v) => setTab(v)}>
                                    <Tab label="Posts" />
                                    {isAdmin && <Tab label="Members" />}
                                    <Tab label="About" />
                                </Tabs>
                            </Paper>

                            {/* Tab Content */}
                            {tab === 0 && (
                                <>
                                    {isMember && (
                                        <Button
                                            component={Link}
                                            to={`/submit?community=${id}`}
                                            variant="contained"
                                            fullWidth
                                            sx={{ mb: 2 }}
                                        >
                                            Create Post
                                        </Button>
                                    )}
                                    {posts.length === 0 ? (
                                        <Paper sx={{ p: 4, textAlign: 'center' }}>
                                            <Typography color="text.secondary">
                                                No posts yet. Be the first to post!
                                            </Typography>
                                        </Paper>
                                    ) : (
                                        posts.map((post) => <PostCard key={post._id} post={post} />)
                                    )}
                                </>
                            )}

                            {tab === 1 && isAdmin && (
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h6" gutterBottom>
                                        Members ({community.members?.length || 0})
                                    </Typography>
                                    <List>
                                        {community.members?.map((member) => (
                                            <ListItem
                                                key={member._id}
                                                secondaryAction={
                                                    !community.admins?.some(a => a._id === member._id) && isCreator && (
                                                        <Button size="small" onClick={() => handlePromote(member._id)}>
                                                            Make Admin
                                                        </Button>
                                                    )
                                                }
                                            >
                                                <ListItemAvatar>
                                                    <Avatar src={member.avatar}>{member.username?.[0]?.toUpperCase()}</Avatar>
                                                </ListItemAvatar>
                                                <ListItemText
                                                    primary={member.username}
                                                    secondary={
                                                        community.admins?.some(a => a._id === member._id)
                                                            ? community.creator?._id === member._id
                                                                ? 'Creator'
                                                                : 'Admin'
                                                            : 'Member'
                                                    }
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                </Paper>
                            )}

                            {tab === (isAdmin ? 2 : 1) && (
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h6" gutterBottom>
                                        About r/{community.name}
                                    </Typography>
                                    <Typography paragraph>{community.description}</Typography>
                                    {community.rules?.length > 0 && (
                                        <>
                                            <Divider sx={{ my: 2 }} />
                                            <Typography variant="h6" gutterBottom>
                                                Rules
                                            </Typography>
                                            {community.rules.map((rule, index) => (
                                                <Box key={index} sx={{ mb: 2 }}>
                                                    <Typography fontWeight={600}>
                                                        {index + 1}. {rule.title}
                                                    </Typography>
                                                    {rule.description && (
                                                        <Typography variant="body2" color="text.secondary">
                                                            {rule.description}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            ))}
                                        </>
                                    )}
                                </Paper>
                            )}
                        </Box>

                        <Sidebar />
                    </Box>
                </Container>
            </Box>

            {/* Invite Dialog */}
            <Dialog open={inviteDialog} onClose={() => setInviteDialog(false)}>
                <DialogTitle>Invite User</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Enter the email address of the user you want to invite. They will receive a notification.
                    </Typography>
                    <TextField
                        fullWidth
                        label="Email Address"
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="user@example.com"
                        disabled={inviteLoading}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setInviteDialog(false)} disabled={inviteLoading}>
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleInvite}
                        disabled={inviteLoading || !inviteEmail.trim()}
                    >
                        {inviteLoading ? 'Sending...' : 'Send Invite'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Edit Dialog - Community Admin */}
            <Dialog open={editDialog} onClose={handleEditDialogClose} maxWidth="sm" fullWidth>
                <DialogTitle>Edit Community</DialogTitle>
                <DialogContent>
                    {/* Community Icon Upload */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 2, mb: 3 }}>
                        <Avatar
                            src={iconPreview || getAvatarUrl(community?.icon)}
                            sx={{
                                width: 100,
                                height: 100,
                                mb: 2,
                                fontSize: 40,
                                background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                            }}
                        >
                            {community?.name?.[0]?.toUpperCase()}
                        </Avatar>
                        <Button
                            variant="outlined"
                            component="label"
                            startIcon={<EditIcon />}
                            size="small"
                        >
                            Change Icon
                            <input
                                type="file"
                                hidden
                                accept="image/*"
                                onChange={handleIconChange}
                            />
                        </Button>
                        {iconFile && (
                            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                                {iconFile.name}
                            </Typography>
                        )}
                    </Box>

                    <TextField
                        fullWidth
                        label="Description"
                        value={editData.description}
                        onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                        multiline
                        rows={3}
                        sx={{ mt: 2 }}
                    />
                    <FormControlLabel
                        control={
                            <Switch
                                checked={editData.isPrivate}
                                onChange={(e) => setEditData({ ...editData, isPrivate: e.target.checked })}
                            />
                        }
                        label="Private Community"
                        sx={{ mt: 2 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleEditDialogClose} disabled={saveLoading}>Cancel</Button>
                    <Button variant="contained" onClick={handleEditSave} disabled={saveLoading}>
                        {saveLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Footer />
        </Box>
    );
};

export default Community;
