import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Chip,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    CircularProgress,
    Avatar,
    Switch,
    FormControlLabel,
    Alert,
} from '@mui/material';
import {
    Delete as DeleteIcon,
    Edit as EditIcon,
    Search as SearchIcon,
    OpenInNew as OpenIcon,
} from '@mui/icons-material';
import { adminAPI } from '../../services/api';
import { formatDistanceToNow } from '../../utils/dateUtils';
import toast from 'react-hot-toast';

const ManageCommunities = () => {
    const [communities, setCommunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [deleteCommunity, setDeleteCommunity] = useState(null);
    const [editCommunity, setEditCommunity] = useState(null);
    const [editData, setEditData] = useState({
        name: '',
        description: '',
        isPrivate: false,
    });

    const fetchCommunities = async () => {
        try {
            setLoading(true);
            const response = await adminAPI.getCommunities({ search });
            setCommunities(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch communities:', error);
            toast.error('Failed to load communities');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCommunities();
    }, []);

    const handleSearch = (e) => {
        if (e.key === 'Enter') {
            fetchCommunities();
        }
    };

    const handleOpenEdit = (community) => {
        setEditCommunity(community);
        setEditData({
            name: community.name,
            description: community.description || '',
            isPrivate: community.isPrivate || false,
        });
    };

    const handleUpdateCommunity = async () => {
        try {
            await adminAPI.updateCommunity(editCommunity._id, editData);
            toast.success('Community updated');
            setEditCommunity(null);
            fetchCommunities();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update community');
        }
    };

    const handleDeleteCommunity = async () => {
        // Check if community has active posts
        if (deleteCommunity.postCount > 0) {
            toast.error(`Cannot delete community with ${deleteCommunity.postCount} active posts. Remove posts first.`);
            setDeleteCommunity(null);
            return;
        }

        try {
            await adminAPI.deleteCommunity(deleteCommunity._id);
            toast.success('Community deleted');
            setDeleteCommunity(null);
            fetchCommunities();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete community');
        }
    };

    return (
        <Box>
            <Typography variant="h5" fontWeight={600} gutterBottom>
                Manage Communities
            </Typography>

            {/* Search */}
            <Paper sx={{ p: 2, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                <SearchIcon color="action" />
                <TextField
                    fullWidth
                    variant="standard"
                    placeholder="Search communities..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyPress={handleSearch}
                    InputProps={{ disableUnderline: true }}
                />
                <Button onClick={fetchCommunities}>Search</Button>
            </Paper>

            {/* Communities Table */}
            <TableContainer component={Paper}>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Community</TableCell>
                                <TableCell>Creator</TableCell>
                                <TableCell>Members</TableCell>
                                <TableCell>Posts</TableCell>
                                <TableCell>Type</TableCell>
                                <TableCell>Created</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {communities.map((community) => (
                                <TableRow key={community._id}>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Avatar src={community.icon} sx={{ width: 32, height: 32 }}>
                                                {community.name?.[0]?.toUpperCase()}
                                            </Avatar>
                                            r/{community.name}
                                        </Box>
                                    </TableCell>
                                    <TableCell>{community.creator?.username || 'Unknown'}</TableCell>
                                    <TableCell>{community.memberCount}</TableCell>
                                    <TableCell>{community.postCount}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={community.isPrivate ? 'Private' : 'Public'}
                                            size="small"
                                            color={community.isPrivate ? 'warning' : 'success'}
                                        />
                                    </TableCell>
                                    <TableCell>{formatDistanceToNow(community.createdAt)}</TableCell>
                                    <TableCell align="right">
                                        <IconButton
                                            component={Link}
                                            to={`/r/${community._id}`}
                                            size="small"
                                            title="View Community"
                                        >
                                            <OpenIcon />
                                        </IconButton>
                                        <IconButton
                                            size="small"
                                            onClick={() => handleOpenEdit(community)}
                                            title="Edit Community"
                                        >
                                            <EditIcon />
                                        </IconButton>
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() => setDeleteCommunity(community)}
                                            title="Delete Community"
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </TableContainer>

            {/* Edit Community Dialog */}
            <Dialog open={!!editCommunity} onClose={() => setEditCommunity(null)} maxWidth="sm" fullWidth>
                <DialogTitle>Edit Community</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2 }}>
                        <TextField
                            fullWidth
                            label="Community Name"
                            value={editData.name}
                            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth
                            label="Description"
                            value={editData.description}
                            onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                            multiline
                            rows={3}
                            sx={{ mb: 2 }}
                        />
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={editData.isPrivate}
                                    onChange={(e) => setEditData({ ...editData, isPrivate: e.target.checked })}
                                />
                            }
                            label="Private Community"
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                            Private communities require invitation to join
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditCommunity(null)}>Cancel</Button>
                    <Button onClick={handleUpdateCommunity} variant="contained">
                        Save Changes
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteCommunity} onClose={() => setDeleteCommunity(null)}>
                <DialogTitle>Delete Community</DialogTitle>
                <DialogContent>
                    {deleteCommunity?.postCount > 0 && (
                        <Alert severity="warning" sx={{ mb: 2 }}>
                            This community has {deleteCommunity.postCount} active posts. Communities with active discussions cannot be deleted.
                        </Alert>
                    )}
                    <Typography>
                        Are you sure you want to delete community{' '}
                        <strong>r/{deleteCommunity?.name}</strong>?
                        {deleteCommunity?.postCount === 0 && ' This action cannot be undone.'}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteCommunity(null)}>Cancel</Button>
                    <Button
                        onClick={handleDeleteCommunity}
                        color="error"
                        variant="contained"
                        disabled={deleteCommunity?.postCount > 0}
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ManageCommunities;
