import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Divider,
    Alert,
    InputAdornment,
    IconButton,
} from '@mui/material';
import {
    Forum as DiscussifyIcon,
    TextFields as TextIcon,
    VideoLibrary as VideoIcon,
    Forum as PostIcon,
    Visibility,
    VisibilityOff,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import AnimatedOrbs from '../components/common/AnimatedOrbs';
import Footer from '../components/common/Footer';
import loginCollage from '../assets/login_collage.png';
import toast from 'react-hot-toast';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();

    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Username validation
        if (!formData.username.trim()) {
            setError('Username is required');
            return;
        }

        if (formData.username.length < 3 || formData.username.length > 30) {
            setError('Username must be 3-30 characters');
            return;
        }

        // Email validation
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!formData.email.trim()) {
            setError('Email is required');
            return;
        }

        if (!emailRegex.test(formData.email)) {
            setError('Please enter a valid email address (e.g., user@example.com)');
            return;
        }

        // Password validation
        if (!formData.password) {
            setError('Password is required');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        // Check for at least one uppercase letter
        if (!/[A-Z]/.test(formData.password)) {
            setError('Password must contain at least one uppercase letter');
            return;
        }

        // Check for at least one lowercase letter
        if (!/[a-z]/.test(formData.password)) {
            setError('Password must contain at least one lowercase letter');
            return;
        }

        // Check for at least one number
        if (!/[0-9]/.test(formData.password)) {
            setError('Password must contain at least one number');
            return;
        }

        // Check for at least one special character
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
            setError('Password must contain at least one special character (!@#$%^&*(),.?":{}|<>)');
            return;
        }

        // Confirm password validation
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const result = await register(formData.username, formData.email, formData.password);
            toast.success('Account created successfully! 🎉');
            // Show verification code in browser console only (for development)
            if (result.verificationCode) {
                console.log('%c📧 VERIFICATION CODE: ' + result.verificationCode, 'color: #8B5CF6; font-size: 20px; font-weight: bold;');
            }
            navigate('/verify-email', { state: { email: formData.email } });
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0a0a1a' : '#f5f3ff',
            overflow: 'hidden',
        }}>
            <AnimatedOrbs variant="default" />

            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    zIndex: 1,
                    py: 4,
                }}
            >
                <Container maxWidth="lg">
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: { xs: 0, md: 8 },
                            flexDirection: { xs: 'column', md: 'row' },
                        }}
                    >
                        {/* Left Side - Image Collage */}
                        <Box
                            sx={{
                                flex: 1,
                                display: { xs: 'none', md: 'flex' },
                                justifyContent: 'center',
                                alignItems: 'center',
                                position: 'relative',
                                maxWidth: 500,
                            }}
                        >
                            {/* Main collage image */}
                            <Box
                                sx={{
                                    position: 'relative',
                                    animation: 'float 6s ease-in-out infinite',
                                    '@keyframes float': {
                                        '0%, 100%': { transform: 'translateY(0)' },
                                        '50%': { transform: 'translateY(-15px)' },
                                    },
                                }}
                            >
                                <Box
                                    component="img"
                                    src={loginCollage}
                                    alt="Discussify Features"
                                    sx={{
                                        width: '100%',
                                        maxWidth: 420,
                                        height: 'auto',
                                        filter: 'drop-shadow(0 20px 50px rgba(139, 92, 246, 0.3))',
                                    }}
                                />

                                {/* Floating badges */}
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        top: '10%',
                                        left: '-10%',
                                        background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                                        borderRadius: '50%',
                                        p: 1.5,
                                        boxShadow: '0 8px 25px rgba(139, 92, 246, 0.4)',
                                        animation: 'pulse 2s ease-in-out infinite',
                                        '@keyframes pulse': {
                                            '0%, 100%': { transform: 'scale(1)' },
                                            '50%': { transform: 'scale(1.1)' },
                                        },
                                    }}
                                >
                                    <TextIcon sx={{ color: 'white', fontSize: 24 }} />
                                </Box>

                                <Box
                                    sx={{
                                        position: 'absolute',
                                        top: '30%',
                                        right: '-5%',
                                        background: 'linear-gradient(135deg, #06B6D4 0%, #8B5CF6 100%)',
                                        borderRadius: '50%',
                                        p: 1.5,
                                        boxShadow: '0 8px 25px rgba(6, 182, 212, 0.4)',
                                        animation: 'pulse 2s ease-in-out infinite 0.5s',
                                    }}
                                >
                                    <VideoIcon sx={{ color: 'white', fontSize: 24 }} />
                                </Box>

                                <Box
                                    sx={{
                                        position: 'absolute',
                                        bottom: '20%',
                                        left: '-5%',
                                        background: 'linear-gradient(135deg, #EC4899 0%, #F59E0B 100%)',
                                        borderRadius: '50%',
                                        p: 1.5,
                                        boxShadow: '0 8px 25px rgba(236, 72, 153, 0.4)',
                                        animation: 'pulse 2s ease-in-out infinite 1s',
                                    }}
                                >
                                    <PostIcon sx={{ color: 'white', fontSize: 24 }} />
                                </Box>
                            </Box>

                            {/* Feature text below image */}
                            <Box
                                sx={{
                                    position: 'absolute',
                                    bottom: -40,
                                    textAlign: 'center',
                                    width: '100%',
                                }}
                            >
                                <Typography
                                    variant="h6"
                                    sx={{
                                        background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                        backgroundClip: 'text',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        fontWeight: 700,
                                    }}
                                >
                                    Text • Posts • Videos
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    All your discussions in one place
                                </Typography>
                            </Box>
                        </Box>

                        {/* Right Side - Register Form */}
                        <Box sx={{ width: { xs: '100%', md: 'auto' }, maxWidth: 420 }}>
                            <Paper
                                sx={{
                                    p: 4,
                                    backdropFilter: 'blur(20px)',
                                    background: (theme) =>
                                        theme.palette.mode === 'dark'
                                            ? 'rgba(18, 18, 42, 0.9)'
                                            : 'rgba(255, 255, 255, 0.95)',
                                    border: '1px solid',
                                    borderColor: (theme) =>
                                        theme.palette.mode === 'dark'
                                            ? 'rgba(139, 92, 246, 0.2)'
                                            : 'rgba(139, 92, 246, 0.15)',
                                    borderRadius: 4,
                                    boxShadow: (theme) =>
                                        theme.palette.mode === 'dark'
                                            ? '0 20px 60px rgba(0, 0, 0, 0.4)'
                                            : '0 20px 60px rgba(139, 92, 246, 0.15)',
                                }}
                            >
                                {/* Logo and Title */}
                                <Box sx={{ textAlign: 'center', mb: 3 }}>
                                    <Box
                                        sx={{
                                            width: 72,
                                            height: 72,
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            mx: 'auto',
                                            mb: 2,
                                            boxShadow: '0 12px 40px rgba(139, 92, 246, 0.4)',
                                        }}
                                    >
                                        <DiscussifyIcon sx={{ fontSize: 36, color: 'white' }} />
                                    </Box>
                                    <Typography
                                        variant="h4"
                                        fontWeight={800}
                                        sx={{
                                            background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                            backgroundClip: 'text',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                        }}
                                    >
                                        Join Discussify
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                        Create an account to start discussing
                                    </Typography>
                                </Box>

                                {error && (
                                    <Alert
                                        severity="error"
                                        sx={{
                                            mb: 2,
                                            borderRadius: 2,
                                        }}
                                    >
                                        {error}
                                    </Alert>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <TextField
                                        fullWidth
                                        label="Username"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        required
                                        autoComplete="off"
                                        sx={{ mb: 2 }}
                                        helperText="3-30 characters"
                                    />
                                    <TextField
                                        fullWidth
                                        label="Email"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        autoComplete="off"
                                        sx={{ mb: 2 }}
                                    />
                                    <TextField
                                        fullWidth
                                        label="Password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        sx={{ mb: 2 }}
                                        helperText="At least 6 characters"
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        edge="end"
                                                        size="small"
                                                    >
                                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                    <TextField
                                        fullWidth
                                        label="Confirm Password"
                                        name="confirmPassword"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required
                                        sx={{ mb: 3 }}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                        edge="end"
                                                        size="small"
                                                    >
                                                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        fullWidth
                                        size="large"
                                        disabled={loading}
                                        sx={{
                                            py: 1.5,
                                            fontSize: '1rem',
                                            fontWeight: 600,
                                            background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                            boxShadow: '0 8px 25px rgba(139, 92, 246, 0.4)',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #7C3AED 0%, #0891B2 100%)',
                                                boxShadow: '0 12px 35px rgba(139, 92, 246, 0.5)',
                                                transform: 'translateY(-2px)',
                                            },
                                            '&:disabled': {
                                                background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                                opacity: 0.7,
                                            },
                                        }}
                                    >
                                        {loading ? 'Creating account...' : 'Create Account'}
                                    </Button>
                                </form>

                                <Divider sx={{ my: 3 }}>
                                    <Typography variant="caption" color="text.secondary">
                                        OR
                                    </Typography>
                                </Divider>

                                <Typography variant="body2" textAlign="center">
                                    Already have an account?{' '}
                                    <Link
                                        to="/login"
                                        style={{
                                            background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                            backgroundClip: 'text',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            fontWeight: 700,
                                            textDecoration: 'none'
                                        }}
                                    >
                                        Sign in
                                    </Link>
                                </Typography>
                            </Paper>
                        </Box>
                    </Box>
                </Container>
            </Box>

            {/* Footer */}
            <Footer />
        </Box>
    );
};

export default Register;
