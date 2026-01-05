import { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Avatar,
    Divider,
    Switch,
    FormControlLabel,
    Grid,
    Alert,
    IconButton,
} from '@mui/material';
import { CameraAlt as CameraIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { authAPI, getAvatarUrl } from '../services/api';
import AnimatedOrbs from '../components/common/AnimatedOrbs';
import Footer from '../components/common/Footer';
import toast from 'react-hot-toast';

const Settings = () => {
    const { user, updateUser } = useAuth();
    const [profile, setProfile] = useState({
        username: '',
        email: '',
        bio: '',
    });
    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [notifications, setNotifications] = useState({
        emailNotifications: true,
        browserNotifications: true,
        communityInvites: true,
        postMentions: true,
        commentReplies: true,
    });
    const [loading, setLoading] = useState(false);
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [error, setError] = useState('');
    const [passwordError, setPasswordError] = useState('');

    useEffect(() => {
        if (user) {
            setProfile({
                username: user.username || '',
                email: user.email || '',
                bio: user.bio || '',
            });
            if (user.notificationSettings) {
                setNotifications(user.notificationSettings);
            }
        }
    }, [user]);

    const handleProfileChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handlePasswordChange = (e) => {
        setPasswords({ ...passwords, [e.target.name]: e.target.value });
    };

    const handleNotificationChange = (e) => {
        setNotifications({ ...notifications, [e.target.name]: e.target.checked });
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Use FormData for compatibility with multer middleware
            const formData = new FormData();
            formData.append('username', profile.username);
            formData.append('bio', profile.bio || '');

            const response = await authAPI.updateProfile(formData);
            updateUser(response.data.data);
            toast.success('Profile updated!');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordError('');

        if (passwords.newPassword !== passwords.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }

        if (passwords.newPassword.length < 6) {
            setPasswordError('Password must be at least 6 characters');
            return;
        }

        setPasswordLoading(true);

        try {
            await authAPI.updatePassword({
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword,
            });
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
            toast.success('Password updated!');
        } catch (err) {
            setPasswordError(err.response?.data?.message || 'Failed to update password');
        } finally {
            setPasswordLoading(false);
        }
    };

    const handleNotificationSubmit = async () => {
        try {
            await authAPI.updateNotificationSettings(notifications);
            toast.success('Notification settings updated!');
        } catch (err) {
            toast.error('Failed to update settings');
        }
    };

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

        try {
            const response = await authAPI.updateProfile(formData);
            updateUser(response.data.data);
            toast.success('Avatar updated!');
        } catch (error) {
            toast.error('Failed to update avatar');
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', position: 'relative' }}>
            <AnimatedOrbs variant="subtle" />

            <Container maxWidth="md" sx={{ py: 4, position: 'relative', zIndex: 1 }}>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                    Settings
                </Typography>

                {/* Profile Settings */}
                <Paper sx={{ p: 4, mb: 3 }}>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                        Profile
                    </Typography>
                    <Divider sx={{ mb: 3 }} />

                    {/* Avatar */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
                        <Box sx={{ position: 'relative' }}>
                            <Avatar
                                src={getAvatarUrl(user?.avatar)}
                                sx={{ width: 80, height: 80, fontSize: 32 }}
                            >
                                {user?.username?.[0]?.toUpperCase()}
                            </Avatar>
                            <IconButton
                                component="label"
                                sx={{
                                    position: 'absolute',
                                    bottom: -4,
                                    right: -4,
                                    bgcolor: 'primary.main',
                                    color: 'white',
                                    '&:hover': { bgcolor: 'primary.dark' },
                                    width: 28,
                                    height: 28,
                                }}
                            >
                                <CameraIcon fontSize="small" />
                                <input type="file" hidden accept="image/*" onChange={handleAvatarUpload} />
                            </IconButton>
                        </Box>
                        <Box>
                            <Typography fontWeight={600}>{user?.username}</Typography>
                            <Typography variant="body2" color="text.secondary">
                                Click the camera icon to update your avatar
                            </Typography>
                        </Box>
                    </Box>

                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    <form onSubmit={handleProfileSubmit}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Username"
                                    name="username"
                                    value={profile.username}
                                    onChange={handleProfileChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Email"
                                    name="email"
                                    type="email"
                                    value={profile.email}
                                    disabled
                                    helperText="Email address cannot be changed"
                                    sx={{
                                        '& .MuiInputBase-input.Mui-disabled': {
                                            WebkitTextFillColor: 'inherit',
                                            opacity: 0.7,
                                        }
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Bio"
                                    name="bio"
                                    multiline
                                    rows={3}
                                    value={profile.bio}
                                    onChange={handleProfileChange}
                                    placeholder="Tell us about yourself..."
                                />
                            </Grid>
                        </Grid>
                        <Button type="submit" variant="contained" sx={{ mt: 3 }} disabled={loading}>
                            {loading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </form>
                </Paper>

                {/* Password Settings */}
                <Paper sx={{ p: 4, mb: 3 }}>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                        Change Password
                    </Typography>
                    <Divider sx={{ mb: 3 }} />

                    {passwordError && <Alert severity="error" sx={{ mb: 2 }}>{passwordError}</Alert>}

                    <form onSubmit={handlePasswordSubmit}>
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Current Password"
                                    name="currentPassword"
                                    type="password"
                                    value={passwords.currentPassword}
                                    onChange={handlePasswordChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="New Password"
                                    name="newPassword"
                                    type="password"
                                    value={passwords.newPassword}
                                    onChange={handlePasswordChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Confirm New Password"
                                    name="confirmPassword"
                                    type="password"
                                    value={passwords.confirmPassword}
                                    onChange={handlePasswordChange}
                                />
                            </Grid>
                        </Grid>
                        <Button type="submit" variant="contained" sx={{ mt: 3 }} disabled={passwordLoading}>
                            {passwordLoading ? 'Updating...' : 'Update Password'}
                        </Button>
                    </form>
                </Paper>

                {/* Notification Settings */}
                <Paper sx={{ p: 4 }}>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                        Notification Settings
                    </Typography>
                    <Divider sx={{ mb: 3 }} />

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    name="emailNotifications"
                                    checked={notifications.emailNotifications}
                                    onChange={handleNotificationChange}
                                />
                            }
                            label="Email Notifications"
                        />
                        <FormControlLabel
                            control={
                                <Switch
                                    name="browserNotifications"
                                    checked={notifications.browserNotifications}
                                    onChange={handleNotificationChange}
                                />
                            }
                            label="Browser Notifications"
                        />
                        <FormControlLabel
                            control={
                                <Switch
                                    name="communityInvites"
                                    checked={notifications.communityInvites}
                                    onChange={handleNotificationChange}
                                />
                            }
                            label="Community Invites"
                        />
                        <FormControlLabel
                            control={
                                <Switch
                                    name="postMentions"
                                    checked={notifications.postMentions}
                                    onChange={handleNotificationChange}
                                />
                            }
                            label="Post Mentions"
                        />
                        <FormControlLabel
                            control={
                                <Switch
                                    name="commentReplies"
                                    checked={notifications.commentReplies}
                                    onChange={handleNotificationChange}
                                />
                            }
                            label="Comment Replies"
                        />
                    </Box>

                    <Button variant="contained" sx={{ mt: 3 }} onClick={handleNotificationSubmit}>
                        Save Notification Settings
                    </Button>
                </Paper>
            </Container>

            <Footer />
        </Box>
    );
};

export default Settings;
