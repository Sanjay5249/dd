import { createTheme } from '@mui/material/styles';

// Discussify Theme - Premium Purple/Violet gradient theme with glassmorphism
const getDiscussifyTheme = (mode) => createTheme({
    palette: {
        mode,
        primary: {
            main: '#8B5CF6', // Vibrant violet
            light: '#A78BFA',
            dark: '#7C3AED',
            contrastText: '#fff',
        },
        secondary: {
            main: '#EC4899', // Pink accent
            light: '#F472B6',
            dark: '#BE185D',
            contrastText: '#fff',
        },
        ...(mode === 'dark' ? {
            background: {
                default: '#0C0C1D',
                paper: '#15152D',
            },
            text: {
                primary: '#F1F5F9',
                secondary: '#A1A1AA',
            },
        } : {
            background: {
                default: '#F5F3FF',
                paper: '#FFFFFF',
            },
            text: {
                primary: '#1E1B4B',
                secondary: '#6B7280',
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
                        background: mode === 'dark' ? '#0C0C1D' : '#F5F3FF',
                    },
                    '&::-webkit-scrollbar-thumb': {
                        background: 'linear-gradient(180deg, #8B5CF6, #EC4899)',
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
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                },
                contained: {
                    boxShadow: '0 4px 15px rgba(139, 92, 246, 0.35)',
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                    '&:hover': {
                        boxShadow: '0 8px 25px rgba(139, 92, 246, 0.45)',
                        background: 'linear-gradient(135deg, #7C3AED 0%, #DB2777 100%)',
                        transform: 'translateY(-2px)',
                    },
                    '&:active': {
                        transform: 'translateY(0)',
                    },
                },
                outlined: {
                    borderWidth: 2,
                    borderColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.5)' : 'rgba(139, 92, 246, 0.3)',
                    '&:hover': {
                        borderWidth: 2,
                        background: mode === 'dark' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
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
                        ? 'linear-gradient(145deg, rgba(21,21,45,0.9) 0%, rgba(15,15,35,0.95) 100%)'
                        : 'linear-gradient(145deg, rgba(255,255,255,0.95) 0%, rgba(250,248,255,0.9) 100%)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: mode === 'dark'
                        ? '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)'
                        : '0 8px 32px rgba(139, 92, 246, 0.1), inset 0 1px 0 rgba(255,255,255,0.8)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: mode === 'dark'
                            ? '0 16px 48px rgba(139, 92, 246, 0.2), inset 0 1px 0 rgba(255,255,255,0.08)'
                            : '0 16px 48px rgba(139, 92, 246, 0.18)',
                        borderColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.3)' : 'rgba(139, 92, 246, 0.2)',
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
                        ? 'rgba(21,21,45,0.8)'
                        : 'rgba(255,255,255,0.9)',
                    backdropFilter: 'blur(10px)',
                }),
                elevation1: {
                    boxShadow: mode === 'dark'
                        ? '0 4px 20px rgba(0,0,0,0.3)'
                        : '0 4px 20px rgba(139, 92, 246, 0.08)',
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    background: mode === 'dark'
                        ? 'rgba(12,12,29,0.85)'
                        : 'rgba(255,255,255,0.85)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: mode === 'dark'
                        ? '0 4px 30px rgba(0,0,0,0.3)'
                        : '0 4px 30px rgba(139, 92, 246, 0.08)',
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
                    transition: 'all 0.2s ease',
                },
                filled: {
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                    color: '#fff',
                    '&:hover': {
                        background: 'linear-gradient(135deg, #7C3AED 0%, #DB2777 100%)',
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
                    transition: 'all 0.2s ease',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(139, 92, 246, 0.06)',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#8B5CF6',
                    },
                    '&.Mui-focused': {
                        backgroundColor: mode === 'dark' ? 'rgba(139,92,246,0.1)' : 'rgba(139,92,246,0.05)',
                        boxShadow: mode === 'dark'
                            ? '0 0 0 3px rgba(139, 92, 246, 0.2)'
                            : '0 0 0 3px rgba(139, 92, 246, 0.1)',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#8B5CF6',
                        borderWidth: 2,
                    },
                },
                notchedOutline: {
                    borderColor: mode === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(139, 92, 246, 0.15)',
                    transition: 'all 0.2s ease',
                },
                input: {
                    color: mode === 'dark' ? '#F1F5F9' : '#1E1B4B',
                    backgroundColor: 'transparent !important',
                    '&::placeholder': {
                        color: mode === 'dark' ? '#A1A1AA' : '#6B7280',
                        opacity: 1,
                    },
                },
            },
        },
        MuiInputLabel: {
            styleOverrides: {
                root: {
                    color: mode === 'dark' ? '#A1A1AA' : '#6B7280',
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
                            ? '0 0 0 100px #15152D inset !important'
                            : '0 0 0 100px #FFFFFF inset !important',
                        WebkitTextFillColor: mode === 'dark' ? '#F1F5F9 !important' : '#1E1B4B !important',
                        caretColor: mode === 'dark' ? '#F1F5F9' : '#1E1B4B',
                        borderRadius: 'inherit',
                    },
                },
            },
        },
        MuiAvatar: {
            styleOverrides: {
                root: {
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                    border: '2px solid',
                    borderColor: mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(139, 92, 246, 0.2)',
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
                    transition: 'all 0.2s ease',
                    '&:hover': {
                        color: '#8B5CF6',
                        background: mode === 'dark' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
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
                    background: 'linear-gradient(90deg, #8B5CF6, #EC4899)',
                    height: 3,
                    borderRadius: 3,
                },
            },
        },
        MuiIconButton: {
            styleOverrides: {
                root: {
                    transition: 'all 0.2s ease',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.15)' : 'rgba(139, 92, 246, 0.08)',
                        transform: 'scale(1.05)',
                    },
                },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    margin: '4px 8px',
                    transition: 'all 0.2s ease',
                    '&.Mui-selected': {
                        background: mode === 'dark'
                            ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(236, 72, 153, 0.1) 100%)'
                            : 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(236, 72, 153, 0.06) 100%)',
                        '&:hover': {
                            background: mode === 'dark'
                                ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.25) 0%, rgba(236, 72, 153, 0.15) 100%)'
                                : 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(236, 72, 153, 0.08) 100%)',
                        },
                    },
                    '&:hover': {
                        background: mode === 'dark' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.06)',
                    },
                },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    borderRadius: 24,
                    background: mode === 'dark'
                        ? 'linear-gradient(145deg, rgba(21,21,45,0.98) 0%, rgba(12,12,29,0.98) 100%)'
                        : 'rgba(255,255,255,0.98)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid',
                    borderColor: mode === 'dark' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)',
                    boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    background: mode === 'dark'
                        ? 'linear-gradient(180deg, rgba(21,21,45,0.98) 0%, rgba(12,12,29,0.98) 100%)'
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
                        ? 'rgba(21,21,45,0.95)'
                        : 'rgba(30,27,75,0.95)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: 10,
                    fontSize: '0.8rem',
                    padding: '8px 14px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                },
            },
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: {
                    borderRadius: 4,
                    background: mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(139, 92, 246, 0.1)',
                },
                bar: {
                    borderRadius: 4,
                    background: 'linear-gradient(90deg, #8B5CF6, #EC4899)',
                },
            },
        },
        MuiSkeleton: {
            styleOverrides: {
                root: {
                    background: mode === 'dark'
                        ? 'linear-gradient(90deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.05) 100%)'
                        : 'linear-gradient(90deg, rgba(139, 92, 246, 0.05) 0%, rgba(139, 92, 246, 0.1) 50%, rgba(139, 92, 246, 0.05) 100%)',
                },
            },
        },
        MuiBadge: {
            styleOverrides: {
                badge: {
                    background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
                    boxShadow: '0 2px 8px rgba(236, 72, 153, 0.4)',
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
                        background: 'linear-gradient(90deg, #8B5CF6, #EC4899)',
                    },
                },
            },
        },
    },
});

export default getDiscussifyTheme;
