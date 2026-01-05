import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
    Box,
    Container,
    Paper,
    Typography,
    Grid,
    Card,
    CardContent,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    CircularProgress,
    Avatar,
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    People as PeopleIcon,
    Group as GroupIcon,
    Article as ArticleIcon,
} from '@mui/icons-material';
import { adminAPI } from '../../services/api';

const AdminDashboard = () => {
    const location = useLocation();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await adminAPI.getStats();
                setStats(response.data.data);
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const menuItems = [
        { path: '/admin', label: 'Dashboard', icon: <DashboardIcon /> },
        { path: '/admin/users', label: 'Manage Users', icon: <PeopleIcon /> },
        { path: '/admin/communities', label: 'Manage Communities', icon: <GroupIcon /> },
        { path: '/admin/posts', label: 'Manage Posts', icon: <ArticleIcon /> },
    ];

    const isExactAdminPath = location.pathname === '/admin';

    return (
        <Box sx={{ bgcolor: 'background.default', minHeight: 'calc(100vh - 64px)', py: 3 }}>
            <Container maxWidth="xl">
                <Box sx={{ display: 'flex', gap: 3 }}>
                    {/* Sidebar Navigation */}
                    <Box sx={{ width: 250, flexShrink: 0 }}>
                        <Paper>
                            <Box sx={{ p: 2, bgcolor: 'primary.main' }}>
                                <Typography variant="h6" color="white" fontWeight={600}>
                                    Admin Panel
                                </Typography>
                            </Box>
                            <List disablePadding>
                                {menuItems.map((item) => (
                                    <ListItem key={item.path} disablePadding>
                                        <ListItemButton
                                            component={Link}
                                            to={item.path}
                                            selected={location.pathname === item.path}
                                        >
                                            <ListItemIcon>{item.icon}</ListItemIcon>
                                            <ListItemText primary={item.label} />
                                        </ListItemButton>
                                    </ListItem>
                                ))}
                            </List>
                        </Paper>
                    </Box>

                    {/* Main Content */}
                    <Box sx={{ flex: 1 }}>
                        {isExactAdminPath ? (
                            loading ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                                    <CircularProgress />
                                </Box>
                            ) : stats ? (
                                <>
                                    <Typography variant="h5" fontWeight={600} gutterBottom>
                                        Dashboard
                                    </Typography>

                                    {/* Stats Cards */}
                                    <Grid container spacing={3} sx={{ mb: 4 }}>
                                        <Grid item xs={12} sm={6} md={3}>
                                            <Card>
                                                <CardContent>
                                                    <Typography color="text.secondary" gutterBottom>
                                                        Total Users
                                                    </Typography>
                                                    <Typography variant="h4" fontWeight={600}>
                                                        {stats.totalUsers}
                                                    </Typography>
                                                    <Typography variant="caption" color="success.main">
                                                        +{stats.newUsers} this week
                                                    </Typography>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                        <Grid item xs={12} sm={6} md={3}>
                                            <Card>
                                                <CardContent>
                                                    <Typography color="text.secondary" gutterBottom>
                                                        Communities
                                                    </Typography>
                                                    <Typography variant="h4" fontWeight={600}>
                                                        {stats.totalCommunities}
                                                    </Typography>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                        <Grid item xs={12} sm={6} md={3}>
                                            <Card>
                                                <CardContent>
                                                    <Typography color="text.secondary" gutterBottom>
                                                        Total Posts
                                                    </Typography>
                                                    <Typography variant="h4" fontWeight={600}>
                                                        {stats.totalPosts}
                                                    </Typography>
                                                    <Typography variant="caption" color="success.main">
                                                        +{stats.newPosts} this week
                                                    </Typography>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                        <Grid item xs={12} sm={6} md={3}>
                                            <Card>
                                                <CardContent>
                                                    <Typography color="text.secondary" gutterBottom>
                                                        Comments
                                                    </Typography>
                                                    <Typography variant="h4" fontWeight={600}>
                                                        {stats.totalComments}
                                                    </Typography>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    </Grid>

                                    <Grid container spacing={3}>
                                        {/* Top Communities */}
                                        <Grid item xs={12} md={6}>
                                            <Paper sx={{ p: 2 }}>
                                                <Typography variant="h6" fontWeight={600} gutterBottom>
                                                    Top Communities
                                                </Typography>
                                                <List disablePadding>
                                                    {stats.topCommunities?.map((community) => (
                                                        <ListItem key={community._id} disablePadding>
                                                            <ListItemButton component={Link} to={`/r/${community._id}`}>
                                                                <ListItemIcon>
                                                                    <Avatar src={community.icon} sx={{ width: 32, height: 32 }}>
                                                                        {community.name?.[0]?.toUpperCase()}
                                                                    </Avatar>
                                                                </ListItemIcon>
                                                                <ListItemText
                                                                    primary={`r/${community.name}`}
                                                                    secondary={`${community.memberCount} members`}
                                                                />
                                                            </ListItemButton>
                                                        </ListItem>
                                                    ))}
                                                </List>
                                            </Paper>
                                        </Grid>

                                        {/* Recent Users */}
                                        <Grid item xs={12} md={6}>
                                            <Paper sx={{ p: 2 }}>
                                                <Typography variant="h6" fontWeight={600} gutterBottom>
                                                    Recent Users
                                                </Typography>
                                                <List disablePadding>
                                                    {stats.recentUsers?.slice(0, 5).map((user) => (
                                                        <ListItem key={user._id} disablePadding>
                                                            <ListItemButton>
                                                                <ListItemIcon>
                                                                    <Avatar sx={{ width: 32, height: 32 }}>
                                                                        {user.username?.[0]?.toUpperCase()}
                                                                    </Avatar>
                                                                </ListItemIcon>
                                                                <ListItemText
                                                                    primary={user.username}
                                                                    secondary={user.email}
                                                                />
                                                            </ListItemButton>
                                                        </ListItem>
                                                    ))}
                                                </List>
                                            </Paper>
                                        </Grid>
                                    </Grid>
                                </>
                            ) : null
                        ) : (
                            <Outlet />
                        )}
                    </Box>
                </Box>
            </Container>
        </Box>
    );
};

export default AdminDashboard;
