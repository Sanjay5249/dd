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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Stepper,
    Step,
    StepLabel,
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

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Forgot password state
    const [forgotOpen, setForgotOpen] = useState(false);
    const [forgotStep, setForgotStep] = useState(0);
    const [forgotEmail, setForgotEmail] = useState('');
    const [resetCode, setResetCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [forgotLoading, setForgotLoading] = useState(false);
    const [forgotError, setForgotError] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const user = await login(formData.email, formData.password);
            if (user.role === 'admin') {
                toast.success('Welcome back, Admin! 👋');
                navigate('/admin');
            } else {
                toast.success('Welcome back! 👋');
                navigate('/profile');  // Redirect to profile page as per user story
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleTogglePassword = () => {
        setShowPassword(!showPassword);
    };

    // Forgot password handlers
    const handleForgotOpen = () => {
        setForgotOpen(true);
        setForgotStep(0);
        setForgotEmail('');
        setResetCode('');
        setNewPassword('');
        setConfirmPassword('');
        setForgotError('');
    };

    const handleForgotClose = () => {
        setForgotOpen(false);
    };

    const handleSendCode = async () => {
        if (!forgotEmail) {
            setForgotError('Please enter your email');
            return;
        }

        setForgotLoading(true);
        setForgotError('');

        try {
            const response = await fetch(`${API_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: forgotEmail }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Check backend console for reset code!');
                setForgotStep(1);
            } else {
                setForgotError(data.message);
            }
        } catch (err) {
            setForgotError('Failed to send reset code');
        } finally {
            setForgotLoading(false);
        }
    };

    const handleVerifyCode = async () => {
        if (!resetCode) {
            setForgotError('Please enter the reset code');
            return;
        }

        setForgotLoading(true);
        setForgotError('');

        try {
            const response = await fetch(`${API_URL}/auth/verify-reset-code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: forgotEmail, code: resetCode }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Code verified!');
                setForgotStep(2);
            } else {
                setForgotError(data.message);
            }
        } catch (err) {
            setForgotError('Failed to verify code');
        } finally {
            setForgotLoading(false);
        }
    };

    const handleResetPassword = async () => {
        if (newPassword !== confirmPassword) {
            setForgotError('Passwords do not match');
            return;
        }

        if (newPassword.length < 6) {
            setForgotError('Password must be at least 6 characters');
            return;
        }

        setForgotLoading(true);
        setForgotError('');

        try {
            const response = await fetch(`${API_URL}/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: forgotEmail, code: resetCode, newPassword }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Password reset successfully!');
                handleForgotClose();
            } else {
                setForgotError(data.message);
            }
        } catch (err) {
            setForgotError('Failed to reset password');
        } finally {
            setForgotLoading(false);
        }
    };

    const forgotSteps = ['Enter Email', 'Verify Code', 'New Password'];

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

                        {/* Right Side - Login Form */}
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
                                <Box sx={{ textAlign: 'center', mb: 4 }}>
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
                                        discussify
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                        Sign in to continue your journey
                                    </Typography>
                                </Box>

                                {error && (
                                    <Alert
                                        severity="error"
                                        sx={{
                                            mb: 2,
                                            borderRadius: 2,
                                            '& .MuiAlert-icon': {
                                                color: '#EF4444',
                                            },
                                        }}
                                    >
                                        {error}
                                    </Alert>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <TextField
                                        fullWidth
                                        label="Email"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        autoComplete="off"
                                        sx={{ mb: 2.5 }}
                                    />
                                    <TextField
                                        fullWidth
                                        label="Password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        sx={{ mb: 1 }}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        aria-label="toggle password visibility"
                                                        onClick={handleTogglePassword}
                                                        edge="end"
                                                        size="small"
                                                    >
                                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        }}
                                    />

                                    {/* Forgot Password Link */}
                                    <Box sx={{ textAlign: 'right', mb: 2.5 }}>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                color: 'primary.main',
                                                cursor: 'pointer',
                                                '&:hover': {
                                                    textDecoration: 'underline',
                                                },
                                            }}
                                            onClick={handleForgotOpen}
                                        >
                                            Forgot password?
                                        </Typography>
                                    </Box>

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
                                        {loading ? 'Signing in...' : 'Sign In'}
                                    </Button>
                                </form>

                                <Divider sx={{ my: 3 }}>
                                    <Typography variant="caption" color="text.secondary">
                                        OR
                                    </Typography>
                                </Divider>

                                <Typography variant="body2" textAlign="center">
                                    Don't have an account?{' '}
                                    <Link
                                        to="/register"
                                        style={{
                                            background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                            backgroundClip: 'text',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            fontWeight: 700,
                                            textDecoration: 'none'
                                        }}
                                    >
                                        Sign up
                                    </Link>
                                </Typography>
                            </Paper>
                        </Box>
                    </Box>
                </Container>
            </Box>

            {/* Forgot Password Dialog */}
            <Dialog
                open={forgotOpen}
                onClose={handleForgotClose}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        background: (theme) => theme.palette.mode === 'dark'
                            ? 'linear-gradient(145deg, rgba(18,18,42,0.98) 0%, rgba(10,10,26,0.98) 100%)'
                            : 'rgba(255,255,255,0.98)',
                        backdropFilter: 'blur(20px)',
                    }
                }}
            >
                <DialogTitle
                    sx={{
                        pb: 1,
                        background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        fontWeight: 700,
                    }}
                >
                    Reset Password
                </DialogTitle>
                <DialogContent>
                    <Stepper activeStep={forgotStep} sx={{ mb: 3, mt: 1 }}>
                        {forgotSteps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    {forgotError && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {forgotError}
                        </Alert>
                    )}

                    {forgotStep === 0 && (
                        <Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Enter your email address and we'll send a verification code to the console.
                            </Typography>
                            <TextField
                                fullWidth
                                label="Email Address"
                                type="email"
                                value={forgotEmail}
                                onChange={(e) => setForgotEmail(e.target.value)}
                                autoFocus
                            />
                        </Box>
                    )}

                    {forgotStep === 1 && (
                        <Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Check the backend console for your 6-digit verification code.
                            </Typography>
                            <TextField
                                fullWidth
                                label="Verification Code"
                                value={resetCode}
                                onChange={(e) => setResetCode(e.target.value)}
                                placeholder="Enter 6-digit code"
                                inputProps={{ maxLength: 6 }}
                                autoFocus
                            />
                        </Box>
                    )}

                    {forgotStep === 2 && (
                        <Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Enter your new password.
                            </Typography>
                            <TextField
                                fullWidth
                                label="New Password"
                                type={showNewPassword ? 'text' : 'password'}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                sx={{ mb: 2 }}
                                autoFocus
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                                edge="end"
                                                size="small"
                                            >
                                                {showNewPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                            <TextField
                                fullWidth
                                label="Confirm Password"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 3, pt: 0 }}>
                    <Button onClick={handleForgotClose} color="inherit">
                        Cancel
                    </Button>
                    {forgotStep === 0 && (
                        <Button
                            onClick={handleSendCode}
                            variant="contained"
                            disabled={forgotLoading}
                            sx={{
                                background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                            }}
                        >
                            {forgotLoading ? 'Sending...' : 'Send Code'}
                        </Button>
                    )}
                    {forgotStep === 1 && (
                        <Button
                            onClick={handleVerifyCode}
                            variant="contained"
                            disabled={forgotLoading}
                            sx={{
                                background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                            }}
                        >
                            {forgotLoading ? 'Verifying...' : 'Verify Code'}
                        </Button>
                    )}
                    {forgotStep === 2 && (
                        <Button
                            onClick={handleResetPassword}
                            variant="contained"
                            disabled={forgotLoading}
                            sx={{
                                background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                            }}
                        >
                            {forgotLoading ? 'Resetting...' : 'Reset Password'}
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

            {/* Footer - visible at end after scrolling */}
            <Footer />
        </Box>
    );
};

export default Login;
