import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Avatar,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    Divider,
    Chip,
} from '@mui/material';
import { Groups as GroupsIcon } from '@mui/icons-material';
import { notificationAPI, communityAPI } from '../../services/api';
import toast from 'react-hot-toast';

const InvitePopup = ({ open, onClose, invites, onUpdate }) => {
    const [loading, setLoading] = useState({});

    const handleAccept = async (communityId) => {
        setLoading((prev) => ({ ...prev, [communityId]: 'accepting' }));
        try {
            await communityAPI.join(communityId);
            toast.success('Joined community!');
            onUpdate(communityId);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to join');
        } finally {
            setLoading((prev) => ({ ...prev, [communityId]: null }));
        }
    };

    const handleDecline = async (communityId, notificationId) => {
        setLoading((prev) => ({ ...prev, [communityId]: 'declining' }));
        try {
            if (notificationId) {
                await notificationAPI.delete(notificationId);
            }
            toast.success('Invitation declined');
            onUpdate(communityId);
        } catch (error) {
            toast.error('Failed to decline');
        } finally {
            setLoading((prev) => ({ ...prev, [communityId]: null }));
        }
    };

    if (invites.length === 0) {
        return null;
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <GroupsIcon color="primary" />
                    <Box component="span" sx={{ fontWeight: 600 }}>
                        Community Invitations
                    </Box>
                    <Chip label={invites.length} size="small" color="primary" sx={{ ml: 'auto' }} />
                </Box>
            </DialogTitle>
            <DialogContent>
                <List>
                    {invites.map((invite, index) => (
                        <Box key={invite._id || index}>
                            <ListItem
                                sx={{
                                    py: 2,
                                    flexDirection: 'column',
                                    alignItems: 'stretch',
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                    <ListItemAvatar>
                                        <Avatar
                                            src={invite.relatedCommunity?.icon}
                                            sx={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
                                        >
                                            {invite.relatedCommunity?.name?.[0]?.toUpperCase() || 'C'}
                                        </Avatar>
                                    </ListItemAvatar>
                                    <ListItemText
                                        primary={
                                            <Typography fontWeight={600}>
                                                r/{invite.relatedCommunity?.name || 'Community'}
                                            </Typography>
                                        }
                                        secondary={
                                            <Typography variant="body2" color="text.secondary">
                                                {invite.sender?.username ? `Invited by u/${invite.sender.username}` : invite.message}
                                            </Typography>
                                        }
                                    />
                                </Box>
                                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        onClick={() => handleDecline(invite.relatedCommunity?._id, invite._id)}
                                        disabled={!!loading[invite.relatedCommunity?._id]}
                                    >
                                        {loading[invite.relatedCommunity?._id] === 'declining' ? 'Declining...' : 'Decline'}
                                    </Button>
                                    <Button
                                        variant="contained"
                                        size="small"
                                        onClick={() => handleAccept(invite.relatedCommunity?._id)}
                                        disabled={!!loading[invite.relatedCommunity?._id]}
                                    >
                                        {loading[invite.relatedCommunity?._id] === 'accepting' ? 'Joining...' : 'Accept & Join'}
                                    </Button>
                                </Box>
                            </ListItem>
                            {index < invites.length - 1 && <Divider />}
                        </Box>
                    ))}
                </List>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>
    );
};

export default InvitePopup;
