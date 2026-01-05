import { createTheme } from '@mui/material/styles';

// Dashboard Theme - Premium Violet/Cyan gradient theme for logged-in users
const getDashboardTheme = (mode) => createTheme({
    palette: {
        mode,
        primary: {
            main: '#8B5CF6', // Vibrant violet (matching landing page)
            light: '#A78BFA',
            dark: '#7C3AED',
            contrastText: '#fff',
        },
        secondary: {
            main: '#06B6D4', // Cyan accent
            light: '#22D3EE',
            dark: '#0891B2',
            contrastText: '#fff',
        },
        ...(mode === 'dark' ? {
            background: {
                default: '#0A0A1A',
                paper: '#12122A',
            },
            text: {
                primary: '#F8FAFC',
                secondary: '#94A3B8',
            },
        } : {
            background: {
                default: '#F5F3FF',
                paper: '#FFFFFF',
            },
            text: {
                primary: '#1E1B4B',
                secondary: '#64748B',
            },
        }),
        success: {
            main: '#10B981',
            light: '#34D399',
        },
        error: {
            main: '#EF4444',
            light: '#F87171',
        },
        warning: {
            main: '#F59E0B',
            light: '#FBBF24',
        },
        info: {
            main: '#3B82F6',
            light: '#60A5FA',
        },
        divider: mode === 'dark' ? 'rgba(139, 92, 246, 0.15)' : 'rgba(139, 92, 246, 0.1)',
    },
    typography: {
        fontFamily: '"Inter", "SF Pro Display", -apple-system, sans-serif',
        h1: { fontWeight: 800, letterSpacing: '-0.02em' },
        h2: { fontWeight: 700, letterSpacing: '-0.01em' },
        h3: { fontWeight: 700 },
        h4: { fontWeight: 600 },
        h5: { fontWeight: 600 },
        h6: { fontWeight: 600 },
        button: {
            textTransform: 'none',
            fontWeight: 600,
            letterSpacing: '0.02em',
        },
    },
    shape: {
        borderRadius: 16,
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    scrollBehavior: 'smooth',
                    '&::-webkit-scrollbar': {
                        width: '8px',
                    },
                    '&::-webkit-scrollbar-track': {
                        background: mode === 'dark' ? '#0A0A1A' : '#F5F3FF',
                    },
                    '&::-webkit-scrollbar-thumb': {
                        background: 'linear-gradient(180deg, #8B5CF6, #06B6D4)',
                        borderRadius: '4px',
                    },
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    padding: '10px 24px',
                    fontSize: '0.95rem',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                },
                contained: {
                    boxShadow: '0 4px 20px rgba(139, 92, 246, 0.4)',
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                    '&:hover': {
                        boxShadow: '0 8px 30px rgba(139, 92, 246, 0.5)',
                        background: 'linear-gradient(135deg, #7C3AED 0%, #0891B2 100%)',
                        transform: 'translateY(-2px)',
                    },
                    '&:active': {
                        transform: 'translateY(0)',
                    },
                },
                outlined: {
                    borderWidth: 2,
                    borderColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.5)' : 'rgba(139, 92, 246, 0.4)',
                    '&:hover': {
                        borderWidth: 2,
                        background: mode === 'dark'
                            ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(6, 182, 212, 0.1) 100%)'
                            : 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(6, 182, 212, 0.05) 100%)',
                        borderColor: '#8B5CF6',
                    },
                },
                text: {
                    '&:hover': {
                        background: mode === 'dark' ? 'rgba(139, 92, 246, 0.15)' : 'rgba(139, 92, 246, 0.08)',
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: ({ theme }) => ({
                    borderRadius: 20,
                    border: `1px solid ${theme.palette.divider}`,
                    background: mode === 'dark'
                        ? 'linear-gradient(145deg, rgba(18,18,42,0.95) 0%, rgba(10,10,26,0.9) 100%)'
                        : 'linear-gradient(145deg, rgba(255,255,255,0.98) 0%, rgba(245,243,255,0.95) 100%)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: mode === 'dark'
                        ? '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)'
                        : '0 8px 32px rgba(139, 92, 246, 0.1), inset 0 1px 0 rgba(255,255,255,0.9)',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '3px',
                        background: 'linear-gradient(90deg, #8B5CF6, #06B6D4, #8B5CF6)',
                        opacity: 0,
                        transition: 'opacity 0.3s ease',
                    },
                    '&:hover': {
                        transform: 'translateY(-6px)',
                        boxShadow: mode === 'dark'
                            ? '0 20px 60px rgba(139, 92, 246, 0.25), inset 0 1px 0 rgba(255,255,255,0.1)'
                            : '0 20px 60px rgba(139, 92, 246, 0.2)',
                        borderColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.4)' : 'rgba(139, 92, 246, 0.3)',
                        '&::before': {
                            opacity: 1,
                        },
                    },
                }),
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: ({ theme }) => ({
                    backgroundImage: 'none',
                    borderRadius: 16,
                    border: `1px solid ${theme.palette.divider}`,
                    background: mode === 'dark'
                        ? 'rgba(18,18,42,0.9)'
                        : 'rgba(255,255,255,0.95)',
                    backdropFilter: 'blur(12px)',
                    transition: 'all 0.3s ease',
                }),
                elevation1: {
                    boxShadow: mode === 'dark'
                        ? '0 4px 24px rgba(0,0,0,0.35)'
                        : '0 4px 24px rgba(139, 92, 246, 0.1)',
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    background: mode === 'dark'
                        ? 'rgba(10,10,26,0.9)'
                        : 'rgba(255,255,255,0.9)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: mode === 'dark'
                        ? '0 4px 30px rgba(0,0,0,0.35)'
                        : '0 4px 30px rgba(139, 92, 246, 0.1)',
                    borderBottom: '1px solid',
                    borderColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.15)' : 'rgba(139, 92, 246, 0.1)',
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    fontWeight: 500,
                    transition: 'all 0.25s ease',
                },
                filled: {
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                    color: '#fff',
                    '&:hover': {
                        background: 'linear-gradient(135deg, #7C3AED 0%, #0891B2 100%)',
                        transform: 'scale(1.05)',
                    },
                },
                outlined: {
                    borderColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.4)' : 'rgba(139, 92, 246, 0.3)',
                    '&:hover': {
                        background: mode === 'dark' ? 'rgba(139, 92, 246, 0.15)' : 'rgba(139, 92, 246, 0.08)',
                    },
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 14,
                    },
                },
            },
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(139, 92, 246, 0.03)',
                    borderRadius: 14,
                    transition: 'all 0.25s ease',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(139, 92, 246, 0.06)',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#8B5CF6',
                    },
                    '&.Mui-focused': {
                        backgroundColor: mode === 'dark' ? 'rgba(139,92,246,0.1)' : 'rgba(139,92,246,0.05)',
                        boxShadow: '0 0 0 4px rgba(139, 92, 246, 0.15)',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#8B5CF6',
                        borderWidth: 2,
                    },
                },
                notchedOutline: {
                    borderColor: mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(139, 92, 246, 0.15)',
                    transition: 'all 0.25s ease',
                },
                input: {
                    color: mode === 'dark' ? '#F8FAFC' : '#1E1B4B',
                    backgroundColor: 'transparent !important',
                    '&::placeholder': {
                        color: mode === 'dark' ? '#94A3B8' : '#64748B',
                        opacity: 1,
                    },
                },
            },
        },
        MuiInputLabel: {
            styleOverrides: {
                root: {
                    color: mode === 'dark' ? '#94A3B8' : '#64748B',
                    '&.Mui-focused': {
                        color: '#8B5CF6',
                    },
                },
            },
        },
        MuiInputBase: {
            styleOverrides: {
                root: {
                    backgroundColor: 'transparent',
                },
                input: {
                    backgroundColor: 'transparent !important',
                    '&:-webkit-autofill': {
                        WebkitBoxShadow: mode === 'dark'
                            ? '0 0 0 100px #12122A inset !important'
                            : '0 0 0 100px #FFFFFF inset !important',
                        WebkitTextFillColor: mode === 'dark' ? '#F8FAFC !important' : '#1E1B4B !important',
                        caretColor: mode === 'dark' ? '#F8FAFC' : '#1E1B4B',
                        borderRadius: 'inherit',
                    },
                },
            },
        },
        MuiAvatar: {
            styleOverrides: {
                root: {
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                    border: '3px solid',
                    borderColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.3)' : 'rgba(139, 92, 246, 0.2)',
                    boxShadow: '0 4px 15px rgba(139, 92, 246, 0.3)',
                },
            },
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    minHeight: 48,
                    transition: 'all 0.25s ease',
                    '&:hover': {
                        color: '#8B5CF6',
                        background: mode === 'dark'
                            ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(6, 182, 212, 0.08) 100%)'
                            : 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(6, 182, 212, 0.05) 100%)',
                    },
                    '&.Mui-selected': {
                        color: '#8B5CF6',
                    },
                },
            },
        },
        MuiTabs: {
            styleOverrides: {
                indicator: {
                    background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
                    height: 3,
                    borderRadius: 3,
                },
            },
        },
        MuiIconButton: {
            styleOverrides: {
                root: {
                    transition: 'all 0.25s ease',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.15)' : 'rgba(139, 92, 246, 0.1)',
                        transform: 'scale(1.1)',
                    },
                },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    margin: '4px 8px',
                    transition: 'all 0.25s ease',
                    '&.Mui-selected': {
                        background: mode === 'dark'
                            ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(6, 182, 212, 0.12) 100%)'
                            : 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(6, 182, 212, 0.06) 100%)',
                        '&:hover': {
                            background: mode === 'dark'
                                ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.28) 0%, rgba(6, 182, 212, 0.18) 100%)'
                                : 'linear-gradient(135deg, rgba(139, 92, 246, 0.18) 0%, rgba(6, 182, 212, 0.1) 100%)',
                        },
                    },
                    '&:hover': {
                        background: mode === 'dark' ? 'rgba(139, 92, 246, 0.12)' : 'rgba(139, 92, 246, 0.06)',
                    },
                },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    borderRadius: 24,
                    background: mode === 'dark'
                        ? 'linear-gradient(145deg, rgba(18,18,42,0.98) 0%, rgba(10,10,26,0.98) 100%)'
                        : 'rgba(255,255,255,0.98)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid',
                    borderColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)',
                    boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    background: mode === 'dark'
                        ? 'linear-gradient(180deg, rgba(18,18,42,0.98) 0%, rgba(10,10,26,0.98) 100%)'
                        : 'rgba(255,255,255,0.98)',
                    backdropFilter: 'blur(20px)',
                    borderRight: '1px solid',
                    borderColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.15)' : 'rgba(139, 92, 246, 0.1)',
                },
            },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    background: mode === 'dark'
                        ? 'linear-gradient(135deg, rgba(18,18,42,0.98) 0%, rgba(10,10,26,0.98) 100%)'
                        : 'rgba(30,27,75,0.95)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: 10,
                    fontSize: '0.8rem',
                    padding: '10px 16px',
                    boxShadow: '0 8px 25px rgba(0,0,0,0.25)',
                    border: `1px solid ${mode === 'dark' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)'}`,
                },
            },
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: {
                    borderRadius: 6,
                    background: mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(139, 92, 246, 0.1)',
                    height: 6,
                },
                bar: {
                    borderRadius: 6,
                    background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
                },
            },
        },
        MuiSkeleton: {
            styleOverrides: {
                root: {
                    background: mode === 'dark'
                        ? 'linear-gradient(90deg, rgba(139, 92, 246, 0.05) 0%, rgba(139, 92, 246, 0.15) 50%, rgba(139, 92, 246, 0.05) 100%)'
                        : 'linear-gradient(90deg, rgba(139, 92, 246, 0.05) 0%, rgba(139, 92, 246, 0.12) 50%, rgba(139, 92, 246, 0.05) 100%)',
                },
            },
        },
        MuiBadge: {
            styleOverrides: {
                badge: {
                    background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
                    boxShadow: '0 2px 10px rgba(236, 72, 153, 0.5)',
                },
            },
        },
        MuiSwitch: {
            styleOverrides: {
                root: {
                    '& .MuiSwitch-switchBase.Mui-checked': {
                        color: '#8B5CF6',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                        background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
                    },
                },
            },
        },
        MuiDivider: {
            styleOverrides: {
                root: {
                    borderColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.15)' : 'rgba(139, 92, 246, 0.1)',
                },
            },
        },
    },
});

export default getDashboardTheme;
