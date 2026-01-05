import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    Box,
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Tabs,
    Tab,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Alert,
} from '@mui/material';
import {
    TextFields as TextIcon,
    Image as ImageIcon,
    VideoLibrary as VideoIcon,
    Link as LinkIcon,
} from '@mui/icons-material';
import { postAPI, communityAPI } from '../services/api';
import Footer from '../components/common/Footer';
import toast from 'react-hot-toast';

const CreatePost = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [tab, setTab] = useState(0);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        linkUrl: '',
        community: searchParams.get('community') || '',
    });
    const [file, setFile] = useState(null);
    const [communities, setCommunities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const postTypes = ['text', 'image', 'video', 'link'];

    useEffect(() => {
        const fetchCommunities = async () => {
            try {
                const response = await communityAPI.getMy();
                setCommunities(response.data.data.joined || []);
            } catch (error) {
                console.error('Failed to fetch communities:', error);
            }
        };
        fetchCommunities();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.community) {
            setError('Please select a community');
            return;
        }

        if (!formData.title.trim()) {
            setError('Title is required');
            return;
        }

        setLoading(true);

        try {
            const data = {
                title: formData.title,
                community: formData.community,
                type: postTypes[tab],
            };

            if (tab === 0) {
                data.content = formData.content;
            } else if (tab === 1 || tab === 2) {
                data.media = file;
            } else if (tab === 3) {
                data.linkUrl = formData.linkUrl;
            }

            const response = await postAPI.create(data);
            toast.success('Post created!');
            navigate(`/post/${response.data.data._id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create post');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ flex: 1, py: 4 }}>
                <Container maxWidth="md">
                    <Typography variant="h4" fontWeight={700} gutterBottom>
                        Create a Post
                    </Typography>

                    <Paper sx={{ mt: 3 }}>
                        {/* Post Type Tabs */}
                        <Tabs
                            value={tab}
                            onChange={(e, v) => setTab(v)}
                            variant="fullWidth"
                        >
                            <Tab icon={<TextIcon />} label="Text" />
                            <Tab icon={<ImageIcon />} label="Image" />
                            <Tab icon={<VideoIcon />} label="Video" />
                            <Tab icon={<LinkIcon />} label="Link" />
                        </Tabs>

                        <Box sx={{ p: 3 }}>
                            {error && (
                                <Alert severity="error" sx={{ mb: 2 }}>
                                    {error}
                                </Alert>
                            )}

                            <form onSubmit={handleSubmit}>
                                {/* Community Select */}
                                <FormControl fullWidth sx={{ mb: 2 }}>
                                    <InputLabel>Community</InputLabel>
                                    <Select
                                        value={formData.community}
                                        onChange={(e) => setFormData({ ...formData, community: e.target.value })}
                                        label="Community"
                                    >
                                        {communities.map((c) => (
                                            <MenuItem key={c._id} value={c._id}>
                                                r/{c.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>

                                {/* Title */}
                                <TextField
                                    fullWidth
                                    label="Title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    sx={{ mb: 2 }}
                                    inputProps={{ maxLength: 300 }}
                                    helperText={`${formData.title.length}/300`}
                                />

                                {/* Content based on type */}
                                {tab === 0 && (
                                    <TextField
                                        fullWidth
                                        label="Text (optional)"
                                        value={formData.content}
                                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                        multiline
                                        rows={6}
                                        sx={{ mb: 2 }}
                                    />
                                )}

                                {(tab === 1 || tab === 2) && (
                                    <Box sx={{ mb: 2 }}>
                                        <Button variant="outlined" component="label" fullWidth>
                                            {file ? file.name : `Upload ${tab === 1 ? 'Image' : 'Video'}`}
                                            <input
                                                type="file"
                                                hidden
                                                accept={tab === 1 ? 'image/*' : 'video/*'}
                                                onChange={(e) => {
                                                    const selectedFile = e.target.files[0];
                                                    if (selectedFile) {
                                                        // Check file size: 5MB for images, 50MB for videos
                                                        const maxSize = tab === 1 ? 5 * 1024 * 1024 : 50 * 1024 * 1024;
                                                        const maxSizeLabel = tab === 1 ? '5MB' : '50MB';
                                                        if (selectedFile.size > maxSize) {
                                                            setError(`File size must be less than ${maxSizeLabel}`);
                                                            return;
                                                        }
                                                        setFile(selectedFile);
                                                        setError('');
                                                    }
                                                }}
                                            />
                                        </Button>
                                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                            Max size: {tab === 1 ? '5MB' : '50MB'}
                                        </Typography>
                                    </Box>
                                )}

                                {tab === 3 && (
                                    <TextField
                                        fullWidth
                                        label="URL"
                                        value={formData.linkUrl}
                                        onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                                        placeholder="https://example.com"
                                        sx={{ mb: 2 }}
                                    />
                                )}

                                {/* Submit */}
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                    <Button onClick={() => navigate(-1)}>Cancel</Button>
                                    <Button type="submit" variant="contained" disabled={loading}>
                                        {loading ? 'Posting...' : 'Post'}
                                    </Button>
                                </Box>
                            </form>
                        </Box>
                    </Paper>
                </Container>
            </Box>
            <Footer />
        </Box>
    );
};

export default CreatePost;
