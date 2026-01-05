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
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from '@mui/material';
import {
    Delete as DeleteIcon,
    Search as SearchIcon,
    OpenInNew as OpenIcon,
    ThumbUp as ThumbUpIcon,
    Comment as CommentIcon,
} from '@mui/icons-material';
import { adminAPI } from '../../services/api';
import { formatDistanceToNow } from '../../utils/dateUtils';
import toast from 'react-hot-toast';

const ManagePosts = () => {
    const [posts, setPosts] = useState([]);
    const [communities, setCommunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [communityFilter, setCommunityFilter] = useState('');
    const [deletePost, setDeletePost] = useState(null);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const params = {};
            if (search) params.search = search;
            if (communityFilter) params.community = communityFilter;

            const response = await adminAPI.getPosts(params);
            setPosts(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch posts:', error);
            toast.error('Failed to load posts');
        } finally {
            setLoading(false);
        }
    };

    const fetchCommunities = async () => {
        try {
            const response = await adminAPI.getCommunities();
            setCommunities(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch communities:', error);
        }
    };

    useEffect(() => {
        fetchPosts();
        fetchCommunities();
    }, []);

    useEffect(() => {
        fetchPosts();
    }, [communityFilter]);

    const handleSearch = (e) => {
        if (e.key === 'Enter') {
            fetchPosts();
        }
    };

    const handleDeletePost = async () => {
        try {
            await adminAPI.deletePost(deletePost._id);
            toast.success('Post deleted successfully');
            setDeletePost(null);
            fetchPosts();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete post');
        }
    };

    return (
        <Box>
            <Typography variant="h5" fontWeight={600} gutterBottom>
                Manage Posts
            </Typography>

            {/* Search and Filter */}
            <Paper sx={{ p: 2, mb: 3, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 200 }}>
                    <SearchIcon color="action" />
                    <TextField
                        fullWidth
                        variant="standard"
                        placeholder="Search posts..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyPress={handleSearch}
                        InputProps={{ disableUnderline: true }}
                    />
                </Box>
                <FormControl size="small" sx={{ minWidth: 200 }}>
                    <InputLabel>Filter by Community</InputLabel>
                    <Select
                        value={communityFilter}
                        label="Filter by Community"
                        onChange={(e) => setCommunityFilter(e.target.value)}
                    >
                        <MenuItem value="">All Communities</MenuItem>
                        {communities.map((community) => (
                            <MenuItem key={community._id} value={community._id}>
                                r/{community.name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <Button onClick={fetchPosts}>Search</Button>
            </Paper>

            {/* Posts Table */}
            <TableContainer component={Paper}>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Post</TableCell>
                                <TableCell>Author</TableCell>
                                <TableCell>Community</TableCell>
                                <TableCell>Votes</TableCell>
                                <TableCell>Comments</TableCell>
                                <TableCell>Created</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {posts.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <Typography color="text.secondary" py={4}>
                                            No posts found
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                posts.map((post) => (
                                    <TableRow key={post._id}>
                                        <TableCell>
                                            <Box sx={{ maxWidth: 300 }}>
                                                <Typography
                                                    fontWeight={500}
                                                    noWrap
                                                    title={post.title}
                                                >
                                                    {post.title}
                                                </Typography>
                                                {post.type && (
                                                    <Chip
                                                        label={post.type}
                                                        size="small"
                                                        sx={{ mt: 0.5 }}
                                                    />
                                                )}
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Avatar
                                                    src={post.author?.avatar}
                                                    sx={{ width: 24, height: 24 }}
                                                >
                                                    {post.author?.username?.[0]?.toUpperCase()}
                                                </Avatar>
                                                {post.author?.username || 'Unknown'}
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Link
                                                to={`/r/${post.community?._id}`}
                                                style={{ textDecoration: 'none', color: 'inherit' }}
                                            >
                                                r/{post.community?.name || 'Unknown'}
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <ThumbUpIcon fontSize="small" color="action" />
                                                {post.voteCount || 0}
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <CommentIcon fontSize="small" color="action" />
                                                {post.commentCount || 0}
                                            </Box>
                                        </TableCell>
                                        <TableCell>{formatDistanceToNow(post.createdAt)}</TableCell>
                                        <TableCell align="right">
                                            <IconButton
                                                component={Link}
                                                to={`/post/${post._id}`}
                                                size="small"
                                                title="View Post"
                                            >
                                                <OpenIcon />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() => setDeletePost(post)}
                                                title="Delete Post"
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                )}
            </TableContainer>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deletePost} onClose={() => setDeletePost(null)}>
                <DialogTitle>Delete Post</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete the post{' '}
                        <strong>"{deletePost?.title}"</strong>?
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        This will also delete all comments on this post. This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeletePost(null)}>Cancel</Button>
                    <Button
                        onClick={handleDeletePost}
                        color="error"
                        variant="contained"
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ManagePosts;
