import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    AppBar,
    Toolbar,
    Box,
    IconButton,
    Menu,
    MenuItem,
    Avatar,
    Button,
    Badge,
    Typography,
    Divider,
    ListItemIcon,
    InputBase,
} from '@mui/material';
import {
    Search as SearchIcon,
    Add as AddIcon,
    Notifications as NotificationsIcon,
    Person as PersonIcon,
    Settings as SettingsIcon,
    Logout as LogoutIcon,
    AdminPanelSettings as AdminIcon,
    Forum as DiscussifyIcon,
    DarkMode as DarkModeIcon,
    LightMode as LightModeIcon,
} from '@mui/icons-material';
import { styled, alpha } from '@mui/material/styles';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useThemeMode } from '../../context/ThemeContext';
import { getAvatarUrl } from '../../services/api';
import NotificationMenu from './NotificationMenu';

const Search = styled('div')(({ theme }) => ({
    position: 'relative',
    borderRadius: 20,
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
    '&:hover': {
        backgroundColor: alpha(theme.palette.primary.main, 0.12),
    },
    marginRight: theme.spacing(2),
    marginLeft: 0,
    width: '100%',
    [theme.breakpoints.up('sm')]: {
        marginLeft: theme.spacing(3),
        width: 'auto',
    },
    transition: 'all 0.3s ease',
    border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
    padding: theme.spacing(0, 2),
    height: '100%',
    position: 'absolute',
    pointerEvents: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: theme.palette.text.secondary,
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
    color: 'inherit',
    width: '100%',
    '& .MuiInputBase-input': {
        padding: theme.spacing(1, 1, 1, 0),
        paddingLeft: `calc(1em + ${theme.spacing(4)})`,
        transition: theme.transitions.create('width'),
        width: '100%',
        [theme.breakpoints.up('md')]: {
            width: '30ch',
            '&:focus': {
                width: '40ch',
            },
        },
    },
}));

const Navbar = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const { unreadCount } = useNotifications();
    const { mode, toggleMode } = useThemeMode();
    const [anchorEl, setAnchorEl] = useState(null);
    const [notificationAnchor, setNotificationAnchor] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleProfileMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleNotificationOpen = (event) => {
        setNotificationAnchor(event.currentTarget);
    };

    const handleNotificationClose = () => {
        setNotificationAnchor(null);
    };

    const handleLogout = () => {
        logout();
        handleMenuClose();
        navigate('/');
    };

    const handleSearch = (e) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
        }
    };

    return (
        <AppBar
            position="sticky"
            sx={{
                bgcolor: 'background.paper',
                borderBottom: '1px solid',
                borderColor: 'divider',
            }}
        >
            <Toolbar>
                {/* Logo */}
                <Box
                    component={Link}
                    to={isAuthenticated ? '/home' : '/'}
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        textDecoration: 'none',
                        color: 'inherit',
                    }}
                >
                    <DiscussifyIcon
                        sx={{
                            fontSize: 40,
                            mr: 1,
                            background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                            borderRadius: '50%',
                            p: 0.5,
                            color: 'white',
                        }}
                    />
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 700,
                            display: { xs: 'none', sm: 'block' },
                            background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        Discussify
                    </Typography>
                </Box>

                {/* Search */}
                <Search>
                    <SearchIconWrapper>
                        <SearchIcon />
                    </SearchIconWrapper>
                    <StyledInputBase
                        placeholder="Search Discussify"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={handleSearch}
                    />
                </Search>

                <Box sx={{ flexGrow: 1 }} />

                {/* Theme Toggle */}
                <IconButton onClick={toggleMode} sx={{ mr: 1 }}>
                    {mode === 'dark' ? (
                        <LightModeIcon sx={{ color: 'warning.main' }} />
                    ) : (
                        <DarkModeIcon sx={{ color: 'primary.main' }} />
                    )}
                </IconButton>

                {isAuthenticated ? (
                    <>
                        {/* Create Post Button */}
                        <Button
                            component={Link}
                            to="/submit"
                            variant="contained"
                            startIcon={<AddIcon />}
                            sx={{
                                mr: 2,
                                display: { xs: 'none', sm: 'flex' },
                            }}
                        >
                            Create
                        </Button>
                        <IconButton
                            component={Link}
                            to="/submit"
                            sx={{ display: { xs: 'flex', sm: 'none' }, mr: 1 }}
                        >
                            <AddIcon />
                        </IconButton>

                        {/* Notifications */}
                        <IconButton onClick={handleNotificationOpen}>
                            <Badge badgeContent={unreadCount} color="error">
                                <NotificationsIcon />
                            </Badge>
                        </IconButton>

                        {/* Profile Menu */}
                        <IconButton onClick={handleProfileMenuOpen} sx={{ ml: 1 }}>
                            <Avatar
                                src={getAvatarUrl(user?.avatar)}
                                sx={{ width: 32, height: 32 }}
                            >
                                {user?.username?.[0]?.toUpperCase()}
                            </Avatar>
                        </IconButton>

                        <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleMenuClose}
                            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                            PaperProps={{
                                sx: { width: 220, mt: 1 },
                            }}
                        >
                            <Box sx={{ px: 2, py: 1 }}>
                                <Typography variant="subtitle2" fontWeight={600}>
                                    {user?.username}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {user?.email}
                                </Typography>
                            </Box>
                            <Divider />
                            <MenuItem component={Link} to="/profile" onClick={handleMenuClose}>
                                <ListItemIcon>
                                    <PersonIcon fontSize="small" />
                                </ListItemIcon>
                                Profile
                            </MenuItem>
                            <MenuItem component={Link} to="/settings" onClick={handleMenuClose}>
                                <ListItemIcon>
                                    <SettingsIcon fontSize="small" />
                                </ListItemIcon>
                                Settings
                            </MenuItem>
                            {isAdmin && (
                                <MenuItem component={Link} to="/admin" onClick={handleMenuClose}>
                                    <ListItemIcon>
                                        <AdminIcon fontSize="small" />
                                    </ListItemIcon>
                                    Admin Panel
                                </MenuItem>
                            )}
                            <Divider />
                            <MenuItem onClick={handleLogout}>
                                <ListItemIcon>
                                    <LogoutIcon fontSize="small" />
                                </ListItemIcon>
                                Logout
                            </MenuItem>
                        </Menu>

                        <NotificationMenu
                            anchorEl={notificationAnchor}
                            open={Boolean(notificationAnchor)}
                            onClose={handleNotificationClose}
                        />
                    </>
                ) : (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                            component={Link}
                            to="/login"
                            variant="outlined"
                        >
                            Log In
                        </Button>
                        <Button
                            component={Link}
                            to="/register"
                            variant="contained"
                        >
                            Sign Up
                        </Button>
                    </Box>
                )}
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;
