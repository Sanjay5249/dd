import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    Box,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    ListItemButton,
    Avatar,
    Typography,
    IconButton,
    Menu,
    MenuItem,
    Divider,
    Badge,
    Tooltip,
} from '@mui/material';
import {
    Home as HomeIcon,
    Search as SearchIcon,
    Explore as ExploreIcon,
    Forum as ForumIcon,
    Notifications as NotificationsIcon,
    AddBox as AddIcon,
    Person as PersonIcon,
    Settings as SettingsIcon,
    Menu as MenuIcon,
    Logout as LogoutIcon,
    AdminPanelSettings as AdminIcon,
    DarkMode as DarkModeIcon,
    LightMode as LightModeIcon,
    Groups as GroupsIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useThemeMode } from '../../context/ThemeContext';
import { getAvatarUrl } from '../../services/api';
import NotificationMenu from './NotificationMenu';

const LeftSidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const { unreadCount } = useNotifications();
    const { mode, toggleMode } = useThemeMode();
    const [moreAnchor, setMoreAnchor] = useState(null);
    const [notificationAnchor, setNotificationAnchor] = useState(null);

    const handleLogout = () => {
        logout();
        setMoreAnchor(null);
        navigate('/');
    };

    const handleNotificationClick = (event) => {
        setNotificationAnchor(event.currentTarget);
    };

    const handleNotificationClose = () => {
        setNotificationAnchor(null);
    };

    const navItems = [
        { to: '/home', icon: <HomeIcon />, label: 'Home' },
        { to: '/communities', icon: <GroupsIcon />, label: 'Communities' },
    ];

    const actionItems = [
        {
            icon: <Badge badgeContent={unreadCount} color="error"><NotificationsIcon /></Badge>,
            label: 'Notifications',
            onClick: handleNotificationClick,
        },
        { to: '/submit', icon: <AddIcon />, label: 'Create' },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <Box
            sx={{
                width: 240,
                height: '100vh',
                position: 'fixed',
                left: 0,
                top: 0,
                display: 'flex',
                flexDirection: 'column',
                borderRight: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                zIndex: 1200,
                transition: 'all 0.3s ease',
            }}
        >
            {/* Logo */}
            <Box
                component={Link}
                to={isAuthenticated ? '/home' : '/'}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    p: 3,
                    pb: 2,
                    textDecoration: 'none',
                    color: 'inherit',
                }}
            >
                <ForumIcon
                    sx={{
                        fontSize: 36,
                        background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                        borderRadius: '50%',
                        p: 0.75,
                        color: 'white',
                    }}
                />
                <Typography
                    variant="h5"
                    sx={{
                        fontWeight: 800,
                        background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        letterSpacing: '-0.5px',
                    }}
                >
                    discussify
                </Typography>
            </Box>

            {/* Main Navigation */}
            <List sx={{ flex: 1, px: 1.5, py: 1 }}>
                {navItems.map((item) => (
                    <ListItem key={item.to} disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                            component={Link}
                            to={item.to}
                            sx={{
                                borderRadius: 3,
                                py: 1.5,
                                px: 2,
                                transition: 'all 0.2s ease',
                                ...(isActive(item.to) && {
                                    background: (theme) => theme.palette.mode === 'dark'
                                        ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(6, 182, 212, 0.12) 100%)'
                                        : 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(6, 182, 212, 0.06) 100%)',
                                }),
                                '&:hover': {
                                    background: (theme) => theme.palette.mode === 'dark'
                                        ? 'rgba(139, 92, 246, 0.12)'
                                        : 'rgba(139, 92, 246, 0.08)',
                                },
                            }}
                        >
                            <ListItemIcon
                                sx={{
                                    minWidth: 40,
                                    color: isActive(item.to) ? 'primary.main' : 'text.secondary',
                                }}
                            >
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText
                                primary={item.label}
                                primaryTypographyProps={{
                                    fontWeight: isActive(item.to) ? 700 : 500,
                                    color: isActive(item.to) ? 'primary.main' : 'text.primary',
                                }}
                            />
                        </ListItemButton>
                    </ListItem>
                ))}

                <Divider sx={{ my: 2, borderColor: 'rgba(139, 92, 246, 0.1)' }} />

                {/* Action Items */}
                {actionItems.map((item, index) => (
                    <ListItem key={index} disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                            component={item.to ? Link : 'div'}
                            to={item.to}
                            onClick={item.onClick}
                            sx={{
                                borderRadius: 3,
                                py: 1.5,
                                px: 2,
                                transition: 'all 0.2s ease',
                                ...(item.to && isActive(item.to) && {
                                    background: (theme) => theme.palette.mode === 'dark'
                                        ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(6, 182, 212, 0.12) 100%)'
                                        : 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(6, 182, 212, 0.06) 100%)',
                                }),
                                '&:hover': {
                                    background: (theme) => theme.palette.mode === 'dark'
                                        ? 'rgba(139, 92, 246, 0.12)'
                                        : 'rgba(139, 92, 246, 0.08)',
                                },
                            }}
                        >
                            <ListItemIcon
                                sx={{
                                    minWidth: 40,
                                    color: item.to && isActive(item.to) ? 'primary.main' : 'text.secondary',
                                }}
                            >
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText
                                primary={item.label}
                                primaryTypographyProps={{
                                    fontWeight: item.to && isActive(item.to) ? 700 : 500,
                                }}
                            />
                        </ListItemButton>
                    </ListItem>
                ))}

                <Divider sx={{ my: 2, borderColor: 'rgba(139, 92, 246, 0.1)' }} />

                {/* Profile */}
                {isAuthenticated && (
                    <ListItem disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                            component={Link}
                            to="/profile"
                            sx={{
                                borderRadius: 3,
                                py: 1.5,
                                px: 2,
                                transition: 'all 0.2s ease',
                                ...(isActive('/profile') && {
                                    background: (theme) => theme.palette.mode === 'dark'
                                        ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(6, 182, 212, 0.12) 100%)'
                                        : 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(6, 182, 212, 0.06) 100%)',
                                }),
                                '&:hover': {
                                    background: (theme) => theme.palette.mode === 'dark'
                                        ? 'rgba(139, 92, 246, 0.12)'
                                        : 'rgba(139, 92, 246, 0.08)',
                                },
                            }}
                        >
                            <ListItemIcon sx={{ minWidth: 40 }}>
                                <Avatar
                                    src={getAvatarUrl(user?.avatar)}
                                    sx={{
                                        width: 28,
                                        height: 28,
                                        fontSize: 14,
                                        background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
                                        border: isActive('/profile') ? '2px solid' : 'none',
                                        borderColor: 'primary.main',
                                    }}
                                >
                                    {user?.username?.[0]?.toUpperCase()}
                                </Avatar>
                            </ListItemIcon>
                            <ListItemText
                                primary="Profile"
                                primaryTypographyProps={{
                                    fontWeight: isActive('/profile') ? 700 : 500,
                                }}
                            />
                        </ListItemButton>
                    </ListItem>
                )}

                {/* Settings */}
                <ListItem disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                        component={Link}
                        to="/settings"
                        sx={{
                            borderRadius: 3,
                            py: 1.5,
                            px: 2,
                            transition: 'all 0.2s ease',
                            ...(isActive('/settings') && {
                                background: (theme) => theme.palette.mode === 'dark'
                                    ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(6, 182, 212, 0.12) 100%)'
                                    : 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(6, 182, 212, 0.06) 100%)',
                            }),
                            '&:hover': {
                                background: (theme) => theme.palette.mode === 'dark'
                                    ? 'rgba(139, 92, 246, 0.12)'
                                    : 'rgba(139, 92, 246, 0.08)',
                            },
                        }}
                    >
                        <ListItemIcon
                            sx={{
                                minWidth: 40,
                                color: isActive('/settings') ? 'primary.main' : 'text.secondary',
                            }}
                        >
                            <SettingsIcon />
                        </ListItemIcon>
                        <ListItemText
                            primary="Settings"
                            primaryTypographyProps={{
                                fontWeight: isActive('/settings') ? 700 : 500,
                            }}
                        />
                    </ListItemButton>
                </ListItem>
            </List>

            {/* Bottom Section - More Menu */}
            <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <ListItemButton
                    onClick={(e) => setMoreAnchor(e.currentTarget)}
                    sx={{
                        borderRadius: 3,
                        py: 1.5,
                        px: 2,
                        '&:hover': {
                            background: (theme) => theme.palette.mode === 'dark'
                                ? 'rgba(139, 92, 246, 0.12)'
                                : 'rgba(139, 92, 246, 0.08)',
                        },
                    }}
                >
                    <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                        <MenuIcon />
                    </ListItemIcon>
                    <ListItemText primary="More" />
                </ListItemButton>
            </Box>

            {/* More Menu */}
            <Menu
                anchorEl={moreAnchor}
                open={Boolean(moreAnchor)}
                onClose={() => setMoreAnchor(null)}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                PaperProps={{
                    sx: {
                        width: 220,
                        ml: 1,
                        borderRadius: 3,
                    },
                }}
            >
                <MenuItem onClick={toggleMode}>
                    <ListItemIcon>
                        {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
                    </ListItemIcon>
                    {mode === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </MenuItem>
                {isAdmin && (
                    <MenuItem onClick={() => { navigate('/admin'); setMoreAnchor(null); }}>
                        <ListItemIcon>
                            <AdminIcon />
                        </ListItemIcon>
                        Admin Panel
                    </MenuItem>
                )}
                <Divider />
                <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                    <ListItemIcon sx={{ color: 'inherit' }}>
                        <LogoutIcon />
                    </ListItemIcon>
                    Log Out
                </MenuItem>
            </Menu>

            {/* Notification Menu */}
            <NotificationMenu
                anchorEl={notificationAnchor}
                open={Boolean(notificationAnchor)}
                onClose={handleNotificationClose}
            />
        </Box>
    );
};

export default LeftSidebar;
