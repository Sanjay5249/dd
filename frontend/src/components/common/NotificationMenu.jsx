import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Menu,
    MenuItem,
    Typography,
    Box,
    IconButton,
    Divider,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Avatar,
} from '@mui/material';
import {
    CheckCircle as CheckIcon,
    Delete as DeleteIcon,
    FiberManualRecord as DotIcon,
} from '@mui/icons-material';
import { useNotifications } from '../../context/NotificationContext';
import { communityAPI, notificationAPI } from '../../services/api';
import { formatDistanceToNow } from '../../utils/dateUtils';
import toast from 'react-hot-toast';

const NotificationMenu = ({ anchorEl, open, onClose }) => {
    const navigate = useNavigate();
    const { notifications, markAsRead, markAllAsRead, clearAll, fetchNotifications } = useNotifications();
    const [inviteDialog, setInviteDialog] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);

    const handleNotificationClick = (notification) => {
        // Handle community invite specially
        if (notification.type === 'community_invite') {
            setInviteDialog(notification);
            if (!notification.isRead) {
                markAsRead(notification._id);
            }
            return;
        }

        if (!notification.isRead) {
            markAsRead(notification._id);
        }
        if (notification.link) {
            navigate(notification.link);
        }
        onClose();
    };

    const handleAcceptInvite = async () => {
        if (!inviteDialog?.relatedCommunity?._id) return;
        setActionLoading(true);
        try {
            await communityAPI.join(inviteDialog.relatedCommunity._id);
            toast.success('Joined community!');
            setInviteDialog(null);
            fetchNotifications();
            onClose();
            navigate(`/r/${inviteDialog.relatedCommunity._id}`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to join');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeclineInvite = async () => {
        if (!inviteDialog?._id) return;
        setActionLoading(true);
        try {
            await notificationAPI.delete(inviteDialog._id);
            toast.success('Invitation declined');
            setInviteDialog(null);
            fetchNotifications();
        } catch (error) {
            toast.error('Failed to decline');
        } finally {
            setActionLoading(false);
        }
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'new_post':
                return '📝';
            case 'comment':
                return '💬';
            case 'reply':
                return '↩️';
            case 'upvote':
                return '⬆️';
            case 'community_invite':
                return '📧';
            case 'new_member':
                return '👋';
            case 'admin_promotion':
                return '👑';
            default:
                return '🔔';
        }
    };

    return (
        <>
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={onClose}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                PaperProps={{
                    sx: {
                        width: 360,
                        maxHeight: 480,
                        mt: 1,
                    },
                }}
            >
                <Box sx={{ px: 2, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" fontWeight={600}>
                        Notifications
                    </Typography>
                    <Box>
                        <IconButton size="small" onClick={markAllAsRead} title="Mark all as read">
                            <CheckIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" onClick={clearAll} title="Clear all">
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Box>
                </Box>
                <Divider />

                {notifications.length === 0 ? (
                    <Box sx={{ py: 4, textAlign: 'center' }}>
                        <Typography color="text.secondary">No notifications</Typography>
                    </Box>
                ) : (
                    notifications.map((notification) => (
                        <MenuItem
                            key={notification._id}
                            onClick={() => handleNotificationClick(notification)}
                            sx={{
                                py: 1.5,
                                px: 2,
                                bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                                '&:hover': {
                                    bgcolor: 'action.selected',
                                },
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', width: '100%' }}>
                                <Typography sx={{ fontSize: 20, mr: 1.5 }}>
                                    {getNotificationIcon(notification.type)}
                                </Typography>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography
                                        variant="body2"
                                        fontWeight={notification.isRead ? 400 : 600}
                                        sx={{
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {notification.message}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {formatDistanceToNow(notification.createdAt)}
                                    </Typography>
                                </Box>
                                {!notification.isRead && (
                                    <DotIcon sx={{ color: 'primary.main', fontSize: 12, ml: 1 }} />
                                )}
                            </Box>
                        </MenuItem>
                    ))
                )}

                {notifications.length > 0 && (
                    <>
                        <Divider />
                        <Box sx={{ p: 1, textAlign: 'center' }}>
                            <Button size="small" onClick={onClose}>
                                Close
                            </Button>
                        </Box>
                    </>
                )}
            </Menu>

            {/* Invite Dialog */}
            <Dialog open={!!inviteDialog} onClose={() => setInviteDialog(null)} maxWidth="xs" fullWidth>
                <DialogTitle>Community Invitation</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2 }}>
                        <Avatar
                            src={inviteDialog?.relatedCommunity?.icon}
                            sx={{
                                width: 56,
                                height: 56,
                                background: 'linear-gradient(135deg, #7C3AED, #EC4899)'
                            }}
                        >
                            {inviteDialog?.relatedCommunity?.name?.[0]?.toUpperCase()}
                        </Avatar>
                        <Box>
                            <Typography variant="h6" fontWeight={600}>
                                r/{inviteDialog?.relatedCommunity?.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {inviteDialog?.message}
                            </Typography>
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={handleDeclineInvite}
                        disabled={actionLoading}
                    >
                        Decline
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleAcceptInvite}
                        disabled={actionLoading}
                    >
                        {actionLoading ? 'Joining...' : 'Accept & Join'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default NotificationMenu;
