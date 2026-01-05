import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Button,
    Grid,
    Card,
    CardContent,
    Chip,
    IconButton,
} from '@mui/material';
import {
    Forum as DiscussifyIcon,
    Groups as CommunityIcon,
    TrendingUp as TrendingIcon,
    Security as SecurityIcon,
    Notifications as NotificationIcon,
    Speed as SpeedIcon,
    ArrowForward as ArrowIcon,
    DarkMode as DarkModeIcon,
    LightMode as LightModeIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';
import Footer from '../components/common/Footer';

const LandingPage = () => {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const { mode, toggleMode } = useThemeMode();
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [scrollY, setScrollY] = useState(0);

    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth - 0.5) * 20,
                y: (e.clientY / window.innerHeight - 0.5) * 20,
            });
        };

        const handleScroll = () => {
            setScrollY(window.scrollY);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('scroll', handleScroll);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    const features = [
        {
            icon: <CommunityIcon sx={{ fontSize: 40 }} />,
            title: 'Vibrant Communities',
            description: 'Join thousands of communities based on your interests and passions.',
        },
        {
            icon: <TrendingIcon sx={{ fontSize: 40 }} />,
            title: 'Trending Discussions',
            description: 'Stay updated with the hottest topics and viral conversations.',
        },
        {
            icon: <SecurityIcon sx={{ fontSize: 40 }} />,
            title: 'Safe & Secure',
            description: 'Your privacy matters. Advanced security keeps your data protected.',
        },
        {
            icon: <NotificationIcon sx={{ fontSize: 40 }} />,
            title: 'Real-time Updates',
            description: 'Instant notifications keep you connected to what matters most.',
        },
        {
            icon: <SpeedIcon sx={{ fontSize: 40 }} />,
            title: 'Lightning Fast',
            description: 'Optimized performance for seamless browsing experience.',
        },
        {
            icon: <DiscussifyIcon sx={{ fontSize: 40 }} />,
            title: 'Rich Discussions',
            description: 'Express yourself with rich text, images, videos, and more.',
        },
    ];

    const stats = [
        { value: '10K+', label: 'Active Users' },
        { value: '500+', label: 'Communities' },
        { value: '1M+', label: 'Posts Created' },
        { value: '99%', label: 'Uptime' },
    ];

    return (
        <Box sx={{
            minHeight: '100vh',
            bgcolor: mode === 'dark' ? '#0a0a0f' : '#f8f5ff',
            overflow: 'hidden',
            position: 'relative',
            backgroundImage: 'url(/landing-bg.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(10,10,15,0.92) 0%, rgba(15,15,25,0.95) 50%, rgba(8,8,12,0.93) 100%)'
                    : 'linear-gradient(135deg, rgba(248,245,255,0.82) 0%, rgba(240,235,255,0.78) 50%, rgba(255,250,255,0.8) 100%)',
                zIndex: 0,
            },
        }}>
            {/* Navbar */}
            <Box
                component="nav"
                sx={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    zIndex: 1000,
                    py: 2,
                    px: 3,
                    backdropFilter: 'blur(20px)',
                    bgcolor: mode === 'dark' ? 'rgba(10,10,15,0.95)' : 'rgba(255,255,255,0.9)',
                    borderBottom: '1px solid',
                    borderColor: mode === 'dark' ? 'rgba(100,100,120,0.2)' : 'rgba(124,58,237,0.1)',
                    boxShadow: mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(124,58,237,0.08)',
                }}
            >
                <Container maxWidth="lg">
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box
                                sx={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
                                }}
                            >
                                <DiscussifyIcon sx={{ color: 'white', fontSize: 24 }} />
                            </Box>
                            <Typography variant="h6" fontWeight={800} sx={{ color: mode === 'dark' ? 'white' : '#1a1a2e' }}>
                                discussify
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <IconButton onClick={toggleMode} sx={{ color: mode === 'dark' ? 'white' : '#1a1a2e' }}>
                                {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
                            </IconButton>
                            {isAuthenticated ? (
                                <Button
                                    variant="contained"
                                    onClick={() => navigate('/home')}
                                    sx={{
                                        background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                                        px: 3,
                                    }}
                                >
                                    Dashboard
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        onClick={() => navigate('/login')}
                                        sx={{ color: mode === 'dark' ? 'white' : '#1a1a2e' }}
                                    >
                                        Login
                                    </Button>
                                    <Button
                                        variant="contained"
                                        onClick={() => navigate('/register')}
                                        sx={{
                                            background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                                            px: 3,
                                        }}
                                    >
                                        Sign Up
                                    </Button>
                                </>
                            )}
                        </Box>
                    </Box>
                </Container>
            </Box>

            {/* Animated Background */}
            <Box
                sx={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    overflow: 'hidden',
                    zIndex: 0,
                }}
            >
                {/* 3D Floating Orbs */}
                {[...Array(5)].map((_, i) => (
                    <Box
                        key={i}
                        sx={{
                            position: 'absolute',
                            width: [300, 400, 200, 350, 250][i],
                            height: [300, 400, 200, 350, 250][i],
                            borderRadius: '50%',
                            background: [
                                'radial-gradient(circle, rgba(124,58,237,0.3) 0%, transparent 70%)',
                                'radial-gradient(circle, rgba(236,72,153,0.2) 0%, transparent 70%)',
                                'radial-gradient(circle, rgba(59,130,246,0.25) 0%, transparent 70%)',
                                'radial-gradient(circle, rgba(168,85,247,0.2) 0%, transparent 70%)',
                                'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)',
                            ][i],
                            top: ['10%', '60%', '20%', '70%', '40%'][i],
                            left: ['70%', '10%', '30%', '60%', '80%'][i],
                            transform: `translate(${mousePosition.x * (i + 1) * 0.3}px, ${mousePosition.y * (i + 1) * 0.3}px) translateY(${scrollY * 0.1 * (i % 2 === 0 ? 1 : -1)}px)`,
                            transition: 'transform 0.3s ease-out',
                            filter: 'blur(40px)',
                        }}
                    />
                ))}

                {/* Grid Pattern */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundImage: mode === 'dark'
                            ? 'linear-gradient(rgba(124,58,237,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.03) 1px, transparent 1px)'
                            : 'linear-gradient(rgba(124,58,237,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.05) 1px, transparent 1px)',
                        backgroundSize: '50px 50px',
                        transform: `perspective(500px) rotateX(60deg) translateY(${scrollY * 0.5}px)`,
                        transformOrigin: 'center top',
                        opacity: 0.5,
                    }}
                />
            </Box>

            {/* Hero Section */}
            <Box
                sx={{
                    position: 'relative',
                    zIndex: 1,
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    pt: 10,
                }}
            >
                <Container maxWidth="lg">
                    <Grid container spacing={6} alignItems="center">
                        <Grid item xs={12} md={6}>
                            <Box
                                sx={{
                                    transform: `translateY(${-scrollY * 0.2}px)`,
                                    transition: 'transform 0.1s ease-out',
                                }}
                            >
                                <Chip
                                    label="🚀 Now with AI-powered recommendations"
                                    sx={{
                                        mb: 3,
                                        bgcolor: mode === 'dark' ? 'rgba(124,58,237,0.2)' : 'rgba(124,58,237,0.1)',
                                        color: '#7C3AED',
                                        fontWeight: 600,
                                        border: '1px solid rgba(124,58,237,0.3)',
                                    }}
                                />
                                <Typography
                                    variant="h1"
                                    sx={{
                                        fontSize: { xs: '2.5rem', md: '4rem' },
                                        fontWeight: 900,
                                        lineHeight: 1.1,
                                        mb: 3,
                                        color: mode === 'dark' ? 'white' : '#1a1a2e',
                                    }}
                                >
                                    Where Ideas
                                    <Box
                                        component="span"
                                        sx={{
                                            display: 'block',
                                            background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 50%, #3B82F6 100%)',
                                            backgroundClip: 'text',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            backgroundSize: '200% 200%',
                                            animation: 'gradient 5s ease infinite',
                                            '@keyframes gradient': {
                                                '0%': { backgroundPosition: '0% 50%' },
                                                '50%': { backgroundPosition: '100% 50%' },
                                                '100%': { backgroundPosition: '0% 50%' },
                                            },
                                        }}
                                    >
                                        Come Alive
                                    </Box>
                                </Typography>
                                <Typography
                                    variant="h6"
                                    sx={{
                                        color: mode === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)',
                                        mb: 4,
                                        lineHeight: 1.8,
                                        maxWidth: 500,
                                    }}
                                >
                                    Join the next generation of community-driven discussions.
                                    Connect with like-minded people, share your thoughts, and
                                    discover new perspectives.
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                                    <Button
                                        variant="contained"
                                        size="large"
                                        onClick={() => navigate(isAuthenticated ? '/home' : '/register')}
                                        endIcon={<ArrowIcon />}
                                        sx={{
                                            background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                                            px: 4,
                                            py: 1.5,
                                            fontSize: '1.1rem',
                                            boxShadow: '0 10px 40px rgba(124,58,237,0.4)',
                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 15px 50px rgba(124,58,237,0.5)',
                                            },
                                            transition: 'all 0.3s ease',
                                        }}
                                    >
                                        Get Started Free
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        size="large"
                                        onClick={() => navigate('/communities')}
                                        startIcon={<CommunityIcon />}
                                        sx={{
                                            px: 4,
                                            py: 1.5,
                                            fontSize: '1.1rem',
                                            borderColor: mode === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)',
                                            color: mode === 'dark' ? 'white' : '#1a1a2e',
                                            '&:hover': {
                                                borderColor: '#7C3AED',
                                                bgcolor: 'rgba(124,58,237,0.1)',
                                            },
                                        }}
                                    >
                                        Explore Communities
                                    </Button>
                                </Box>
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            {/* 3D Video Card */}
                            <Box
                                sx={{
                                    position: 'relative',
                                    transform: `perspective(1000px) rotateY(${mousePosition.x * 0.5}deg) rotateX(${-mousePosition.y * 0.5}deg) translateY(${-scrollY * 0.1}px)`,
                                    transition: 'transform 0.3s ease-out',
                                    transformStyle: 'preserve-3d',
                                }}
                            >
                                {/* Glow Effect */}
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        top: '10%',
                                        left: '10%',
                                        right: '10%',
                                        bottom: '10%',
                                        background: 'linear-gradient(135deg, rgba(124,58,237,0.5) 0%, rgba(236,72,153,0.5) 100%)',
                                        borderRadius: '24px',
                                        filter: 'blur(60px)',
                                        transform: 'translateZ(-50px)',
                                    }}
                                />
                                {/* Video Container */}
                                <Box
                                    sx={{
                                        position: 'relative',
                                        borderRadius: '24px',
                                        overflow: 'hidden',
                                        border: '1px solid',
                                        borderColor: mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                                        bgcolor: mode === 'dark' ? 'rgba(26,26,46,0.9)' : 'rgba(255,255,255,0.9)',
                                        backdropFilter: 'blur(20px)',
                                        boxShadow: mode === 'dark'
                                            ? '0 25px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)'
                                            : '0 25px 80px rgba(0,0,0,0.2)',
                                        transform: 'translateZ(50px)',
                                    }}
                                >
                                    {/* Browser Header */}
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1,
                                            p: 1.5,
                                            borderBottom: '1px solid',
                                            borderColor: mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', gap: 0.8 }}>
                                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#ff5f57' }} />
                                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#febc2e' }} />
                                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#28c840' }} />
                                        </Box>
                                        <Box
                                            sx={{
                                                flex: 1,
                                                mx: 2,
                                                py: 0.5,
                                                px: 2,
                                                borderRadius: '8px',
                                                bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1,
                                            }}
                                        >
                                            <Box sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: '#28c840' }} />
                                            <Typography variant="caption" color="text.secondary">
                                                discussify.com
                                            </Typography>
                                        </Box>
                                    </Box>
                                    {/* App Preview - Community with Post */}
                                    <Box
                                        sx={{
                                            p: 2,
                                            background: mode === 'dark'
                                                ? 'linear-gradient(135deg, #1a1a2e 0%, #2d2d4a 100%)'
                                                : 'linear-gradient(135deg, #f8f5ff 0%, #f0ebff 100%)',
                                            minHeight: 280,
                                        }}
                                    >
                                        {/* Community Card with Post */}
                                        <Box
                                            sx={{
                                                bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.95)',
                                                borderRadius: '16px',
                                                overflow: 'hidden',
                                                border: '1px solid',
                                                borderColor: mode === 'dark' ? 'rgba(124,58,237,0.3)' : 'rgba(124,58,237,0.15)',
                                                mb: 1.5,
                                            }}
                                        >
                                            {/* Community Header */}
                                            <Box
                                                sx={{
                                                    background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                                                    p: 1.5,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 1.5,
                                                }}
                                            >
                                                <Box sx={{
                                                    width: 36,
                                                    height: 36,
                                                    borderRadius: '10px',
                                                    bgcolor: 'white',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                                                }}>
                                                    <DiscussifyIcon sx={{ color: '#7C3AED', fontSize: 20 }} />
                                                </Box>
                                                <Box>
                                                    <Typography variant="body2" fontWeight={700} sx={{ color: 'white' }}>
                                                        r/programming
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                                                        12.5k members • 234 online
                                                    </Typography>
                                                </Box>
                                            </Box>
                                            
                                            {/* Featured Post Inside Community */}
                                            <Box sx={{ p: 1.5 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                    <Box sx={{
                                                        width: 20,
                                                        height: 20,
                                                        borderRadius: '50%',
                                                        background: 'linear-gradient(135deg, #3B82F6 0%, #10B981 100%)'
                                                    }} />
                                                    <Typography variant="caption" fontWeight={500} color="text.secondary">
                                                        u/devmaster • 2h ago
                                                    </Typography>
                                                </Box>
                                                <Typography variant="body2" fontWeight={600} sx={{ mb: 0.5, fontSize: '0.9rem' }}>
                                                    🚀 Just launched my first open source project!
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                                    After 6 months of work, I'm excited to share my new React component library...
                                                </Typography>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                        <TrendingIcon sx={{ fontSize: 14, color: '#7C3AED' }} />
                                                        <Typography variant="caption" color="primary" fontWeight={600}>2.4k</Typography>
                                                    </Box>
                                                    <Typography variant="caption" color="text.disabled">💬 128</Typography>
                                                    <Typography variant="caption" color="text.disabled">🔗 Share</Typography>
                                                </Box>
                                            </Box>
                                        </Box>

                                        {/* More Discussions Section */}
                                        <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                                            📌 More Discussions
                                        </Typography>
                                        
                                        {/* Discussion Item 1 */}
                                        <Box
                                            sx={{
                                                bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.8)',
                                                borderRadius: '10px',
                                                p: 1,
                                                mb: 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1.5,
                                                border: '1px solid',
                                                borderColor: mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(124,58,237,0.08)',
                                            }}
                                        >
                                            <Box sx={{
                                                width: 28,
                                                height: 28,
                                                borderRadius: '8px',
                                                background: 'linear-gradient(135deg, #3B82F6 0%, #10B981 100%)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0,
                                            }}>
                                                <TrendingIcon sx={{ color: 'white', fontSize: 14 }} />
                                            </Box>
                                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                                <Typography variant="caption" fontWeight={600} sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    AI breakthroughs that will change 2026
                                                </Typography>
                                                <Typography variant="caption" color="text.disabled">r/technology • 5.1k ↑</Typography>
                                            </Box>
                                        </Box>

                                        {/* Discussion Item 2 */}
                                        <Box
                                            sx={{
                                                bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.8)',
                                                borderRadius: '10px',
                                                p: 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1.5,
                                                border: '1px solid',
                                                borderColor: mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(124,58,237,0.08)',
                                            }}
                                        >
                                            <Box sx={{
                                                width: 28,
                                                height: 28,
                                                borderRadius: '8px',
                                                background: 'linear-gradient(135deg, #EC4899 0%, #F59E0B 100%)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0,
                                            }}>
                                                <SpeedIcon sx={{ color: 'white', fontSize: 14 }} />
                                            </Box>
                                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                                <Typography variant="caption" fontWeight={600} sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    My latest UI design - feedback! 🎨
                                                </Typography>
                                                <Typography variant="caption" color="text.disabled">r/design • 892 ↑</Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>
                                {/* Floating Elements */}
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        top: -20,
                                        right: -20,
                                        width: 60,
                                        height: 60,
                                        borderRadius: '16px',
                                        background: 'linear-gradient(135deg, #3B82F6 0%, #7C3AED 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 10px 30px rgba(59,130,246,0.4)',
                                        transform: `translateZ(100px) rotate(${mousePosition.x}deg)`,
                                        animation: 'float 3s ease-in-out infinite',
                                        '@keyframes float': {
                                            '0%, 100%': { transform: 'translateZ(100px) translateY(0)' },
                                            '50%': { transform: 'translateZ(100px) translateY(-10px)' },
                                        },
                                    }}
                                >
                                    <CommunityIcon sx={{ color: 'white', fontSize: 28 }} />
                                </Box>
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        bottom: 20,
                                        left: -30,
                                        width: 50,
                                        height: 50,
                                        borderRadius: '12px',
                                        background: 'linear-gradient(135deg, #EC4899 0%, #F59E0B 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 10px 30px rgba(236,72,153,0.4)',
                                        transform: 'translateZ(80px)',
                                        animation: 'float 4s ease-in-out 1s infinite',
                                    }}
                                >
                                    <NotificationIcon sx={{ color: 'white', fontSize: 24 }} />
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>
                </Container>
            </Box>

            {/* Stats Section */}
            <Box
                sx={{
                    position: 'relative',
                    zIndex: 1,
                    py: 10,
                }}
            >
                <Container maxWidth="lg">
                    <Grid container spacing={4} justifyContent="center">
                        {stats.map((stat, index) => (
                            <Grid item xs={6} md={3} key={index}>
                                <Box
                                    sx={{
                                        textAlign: 'center',
                                        p: 3,
                                        borderRadius: '20px',
                                        bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.5)',
                                        backdropFilter: 'blur(10px)',
                                        border: '1px solid',
                                        borderColor: mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                                        transition: 'all 0.3s ease',
                                        '&:hover': {
                                            transform: 'translateY(-5px)',
                                            borderColor: 'rgba(124,58,237,0.3)',
                                        },
                                    }}
                                >
                                    <Typography
                                        variant="h3"
                                        sx={{
                                            fontWeight: 900,
                                            background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                                            backgroundClip: 'text',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                        }}
                                    >
                                        {stat.value}
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary" fontWeight={500}>
                                        {stat.label}
                                    </Typography>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* Features Section */}
            <Box
                sx={{
                    position: 'relative',
                    zIndex: 1,
                    py: 10,
                }}
            >
                <Container maxWidth="lg">
                    <Box sx={{ textAlign: 'center', mb: 8 }}>
                        <Typography
                            variant="h2"
                            sx={{
                                fontWeight: 800,
                                mb: 2,
                                color: mode === 'dark' ? 'white' : '#1a1a2e',
                            }}
                        >
                            Everything You Need
                        </Typography>
                        <Typography
                            variant="h6"
                            color="text.secondary"
                            sx={{ maxWidth: 600, mx: 'auto' }}
                        >
                            Powerful features designed to enhance your community experience
                        </Typography>
                    </Box>
                    <Grid container spacing={4}>
                        {features.map((feature, index) => (
                            <Grid item xs={12} sm={6} md={4} key={index}>
                                <Card
                                    onClick={() => navigate(isAuthenticated ? '/home' : '/login')}
                                    sx={{
                                        height: '100%',
                                        p: 3,
                                        borderRadius: '20px',
                                        bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.85)',
                                        backdropFilter: 'blur(10px)',
                                        border: '1px solid',
                                        borderColor: mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(124,58,237,0.08)',
                                        transition: 'all 0.3s ease',
                                        cursor: 'pointer',
                                        boxShadow: mode === 'dark' ? 'none' : '0 4px 20px rgba(124,58,237,0.06)',
                                        '&:hover': {
                                            transform: 'translateY(-10px)',
                                            borderColor: 'rgba(124,58,237,0.3)',
                                            boxShadow: mode === 'dark'
                                                ? '0 20px 60px rgba(124,58,237,0.15)'
                                                : '0 20px 60px rgba(124,58,237,0.2)',
                                        },
                                    }}
                                >
                                    <CardContent>
                                        <Box
                                            sx={{
                                                width: 70,
                                                height: 70,
                                                borderRadius: '16px',
                                                background: 'linear-gradient(135deg, rgba(124,58,237,0.1) 0%, rgba(236,72,153,0.1) 100%)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                mb: 3,
                                                color: '#7C3AED',
                                            }}
                                        >
                                            {feature.icon}
                                        </Box>
                                        <Typography variant="h6" fontWeight={700} gutterBottom>
                                            {feature.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                                            {feature.description}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* CTA Section */}
            <Box
                sx={{
                    position: 'relative',
                    zIndex: 1,
                    py: 15,
                }}
            >
                <Container maxWidth="md">
                    <Box
                        sx={{
                            textAlign: 'center',
                            p: 8,
                            borderRadius: '32px',
                            background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(236,72,153,0.15) 100%)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid rgba(124,58,237,0.2)',
                        }}
                    >
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 800,
                                mb: 2,
                                color: mode === 'dark' ? 'white' : '#1a1a2e',
                            }}
                        >
                            Ready to Join the Conversation?
                        </Typography>
                        <Typography
                            variant="h6"
                            color="text.secondary"
                            sx={{ mb: 4, maxWidth: 500, mx: 'auto' }}
                        >
                            Start your journey today and connect with communities that matter to you.
                        </Typography>
                        <Button
                            variant="contained"
                            size="large"
                            onClick={() => navigate(isAuthenticated ? '/home' : '/register')}
                            endIcon={<ArrowIcon />}
                            sx={{
                                background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                                px: 6,
                                py: 2,
                                fontSize: '1.2rem',
                                boxShadow: '0 15px 50px rgba(124,58,237,0.4)',
                                '&:hover': {
                                    transform: 'translateY(-3px)',
                                    boxShadow: '0 20px 60px rgba(124,58,237,0.5)',
                                },
                                transition: 'all 0.3s ease',
                            }}
                        >
                            Create Free Account
                        </Button>
                    </Box>
                </Container>
            </Box>

            {/* Footer */}
            <Footer />
        </Box >
    );
};

export default LandingPage;
