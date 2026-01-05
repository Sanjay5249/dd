import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Alert,
} from '@mui/material';
import {
    Forum as DiscussifyIcon,
    Email as EmailIcon,
    CheckCircle as CheckIcon,
} from '@mui/icons-material';
import { authAPI } from '../services/api';
import AnimatedOrbs from '../components/common/AnimatedOrbs';
import Footer from '../components/common/Footer';
import toast from 'react-hot-toast';

const VerifyEmail = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Get email from navigation state
    const [email, setEmail] = useState(location.state?.email || '');
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // Cooldown timer for resend
    useEffect(() => {
        if (resendCooldown > 0) {
            const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [resendCooldown]);

    const handleVerify = async (e) => {
        e.preventDefault();
        setError('');

        if (!email) {
            setError('Please enter your email');
            return;
        }

        if (!code || code.length !== 6) {
            setError('Please enter the 6-digit verification code');
            return;
        }

        setLoading(true);

        try {
            await authAPI.verifyEmail(email, code);
            setSuccess(true);
            toast.success('Email verified successfully!');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (!email) {
            setError('Please enter your email');
            return;
        }

        setResendLoading(true);
        setError('');

        try {
            await authAPI.sendVerificationCode(email);
            toast.success('Check backend console for new verification code!');
            setResendCooldown(60); // 60 second cooldown
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to resend code');
        } finally {
            setResendLoading(false);
        }
    };

    if (success) {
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
                    }}
                >
                    <Paper
                        sx={{
                            p: 4,
                            textAlign: 'center',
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
                        <CheckIcon sx={{ fontSize: 64, color: '#10B981', mb: 2 }} />
                        <Typography variant="h5" fontWeight={700} gutterBottom>
                            Email Verified!
                        </Typography>
                        <Typography color="text.secondary">
                            Redirecting to login...
                        </Typography>
                    </Paper>
                </Box>
                <Footer />
            </Box>
        );
    }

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
                <Container maxWidth="sm">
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
                                <EmailIcon sx={{ fontSize: 36, color: 'white' }} />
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
                                Verify Your Email
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                Enter the 6-digit code from the backend console
                            </Typography>
                        </Box>

                        {error && (
                            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                                {error}
                            </Alert>
                        )}

                        <form onSubmit={handleVerify}>
                            <TextField
                                fullWidth
                                label="Email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                sx={{ mb: 2 }}
                                disabled={!!location.state?.email}
                            />
                            <TextField
                                fullWidth
                                label="Verification Code"
                                value={code}
                                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="Enter 6-digit code"
                                inputProps={{ maxLength: 6 }}
                                sx={{ mb: 3 }}
                                autoFocus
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
                                {loading ? 'Verifying...' : 'Verify Email'}
                            </Button>
                        </form>

                        <Box sx={{ mt: 3, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                Didn't receive the code?
                            </Typography>
                            <Button
                                onClick={handleResend}
                                disabled={resendLoading || resendCooldown > 0}
                                sx={{
                                    background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                    backgroundClip: 'text',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    fontWeight: 600,
                                }}
                            >
                                {resendLoading
                                    ? 'Sending...'
                                    : resendCooldown > 0
                                        ? `Resend in ${resendCooldown}s`
                                        : 'Resend Code'}
                            </Button>
                        </Box>
                    </Paper>
                </Container>
            </Box>

            <Footer />
        </Box>
    );
};

export default VerifyEmail;
