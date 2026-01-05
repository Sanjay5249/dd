import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Switch,
    FormControlLabel,
    Alert,
    IconButton,
    Divider,
    Avatar,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, CameraAlt as CameraIcon } from '@mui/icons-material';
import { communityAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AnimatedOrbs from '../components/common/AnimatedOrbs';
import Footer from '../components/common/Footer';
import toast from 'react-hot-toast';

const CreateCommunity = () => {
    const navigate = useNavigate();
    const { loadUser } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        isPrivate: false,
    });
    const [rules, setRules] = useState([{ title: '', description: '' }]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [iconFile, setIconFile] = useState(null);
    const [iconPreview, setIconPreview] = useState(null);

    const handleChange = (e) => {
        const { name, value, checked, type } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    const handleIconChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Icon must be less than 5MB');
            return;
        }

        setIconFile(file);
        setIconPreview(URL.createObjectURL(file));
    };

    const handleRuleChange = (index, field, value) => {
        const newRules = [...rules];
        newRules[index][field] = value;
        setRules(newRules);
    };

    const addRule = () => {
        setRules([...rules, { title: '', description: '' }]);
    };

    const removeRule = (index) => {
        setRules(rules.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.name.trim()) {
            setError('Community name is required');
            return;
        }

        if (formData.name.length < 3 || formData.name.length > 50) {
            setError('Community name must be 3-50 characters');
            return;
        }

        if (!formData.description.trim()) {
            setError('Description is required');
            return;
        }

        setLoading(true);

        try {
            const cleanRules = rules.filter(r => r.title.trim());
            const response = await communityAPI.create({
                ...formData,
                rules: cleanRules,
                icon: iconFile,
            });
            toast.success('Community created!');
            // Refresh user data to update joinedCommunities immediately
            await loadUser();
            navigate(`/r/${response.data.data._id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create community');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', position: 'relative' }}>
            <AnimatedOrbs variant="subtle" />

            <Container maxWidth="sm" sx={{ py: 4, position: 'relative', zIndex: 1 }}>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                    Create a Community
                </Typography>

                <Paper sx={{ p: 4, mt: 2 }}>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <form onSubmit={handleSubmit}>
                        {/* Community Icon Upload */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
                            <Box sx={{ position: 'relative' }}>
                                <Avatar
                                    src={iconPreview}
                                    sx={{
                                        width: 80,
                                        height: 80,
                                        fontSize: 32,
                                        background: formData.name
                                            ? 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)'
                                            : 'grey.300',
                                    }}
                                >
                                    {formData.name?.[0]?.toUpperCase() || 'C'}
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
                                    <input type="file" hidden accept="image/*" onChange={handleIconChange} />
                                </IconButton>
                            </Box>
                            <Box>
                                <Typography fontWeight={600}>Community Icon</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Click the camera icon to upload (optional)
                                </Typography>
                            </Box>
                        </Box>

                        <TextField
                            fullWidth
                            label="Community Name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            sx={{ mb: 2 }}
                            helperText="Community names cannot be changed later"
                            inputProps={{ maxLength: 50 }}
                        />

                        <TextField
                            fullWidth
                            label="Description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            multiline
                            rows={3}
                            required
                            sx={{ mb: 2 }}
                            inputProps={{ maxLength: 500 }}
                        />

                        <FormControlLabel
                            control={
                                <Switch
                                    name="isPrivate"
                                    checked={formData.isPrivate}
                                    onChange={handleChange}
                                />
                            }
                            label="Private community (invitation only)"
                            sx={{ mb: 3, display: 'block' }}
                        />

                        <Divider sx={{ my: 3 }} />

                        {/* Rules */}
                        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                            Community Rules (optional)
                        </Typography>
                        {rules.map((rule, index) => (
                            <Box key={index} sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                <Box sx={{ flex: 1 }}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label={`Rule ${index + 1}`}
                                        value={rule.title}
                                        onChange={(e) => handleRuleChange(index, 'title', e.target.value)}
                                        sx={{ mb: 1 }}
                                    />
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Description (optional)"
                                        value={rule.description}
                                        onChange={(e) => handleRuleChange(index, 'description', e.target.value)}
                                    />
                                </Box>
                                {rules.length > 1 && (
                                    <IconButton onClick={() => removeRule(index)} color="error">
                                        <DeleteIcon />
                                    </IconButton>
                                )}
                            </Box>
                        ))}
                        <Button
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={addRule}
                            sx={{ mb: 3 }}
                        >
                            Add Rule
                        </Button>

                        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                            <Button onClick={() => navigate(-1)}>Cancel</Button>
                            <Button type="submit" variant="contained" disabled={loading}>
                                {loading ? 'Creating...' : 'Create Community'}
                            </Button>
                        </Box>
                    </form>
                </Paper>
            </Container>

            <Footer />
        </Box>
    );
};

export default CreateCommunity;
