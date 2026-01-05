import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import getDiscussifyTheme from './theme/redditTheme';
import getDashboardTheme from './theme/dashboardTheme';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeModeProvider, useThemeMode } from './context/ThemeContext';
import Navbar from './components/common/Navbar';
import LeftSidebar from './components/common/LeftSidebar';
import AnimatedOrbs from './components/common/AnimatedOrbs';

// Pages
import LandingPage from './pages/LandingPage';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import Community from './pages/Community';
import Communities from './pages/Communities';
import CreateCommunity from './pages/CreateCommunity';
import CreatePost from './pages/CreatePost';
import PostDetail from './pages/PostDetail';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageCommunities from './pages/admin/ManageCommunities';
import ManagePosts from './pages/admin/ManagePosts';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Admin Route Component
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Guest Route Component (redirect if already logged in)
const GuestRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  return children;
};

function AppContent() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  // Pages that don't show the sidebar
  const isLandingPage = location.pathname === '/';
  const isAuthPage = ['/login', '/register', '/verify-email'].includes(location.pathname);
  const showSidebar = isAuthenticated && !isLandingPage && !isAuthPage;
  const showNavbar = !isLandingPage; // Show navbar on all pages except landing

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      {/* Left Sidebar - only for authenticated pages */}
      {showSidebar && <LeftSidebar />}

      {/* Main Content Area */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          ml: showSidebar ? '240px' : 0,
          minHeight: '100vh',
          transition: 'margin-left 0.3s ease',
        }}
      >
        {/* Show Navbar on all pages except landing, login, register */}
        {showNavbar && <Navbar />}
        {showNavbar && <AnimatedOrbs variant="subtle" />}

        <Box sx={{ flex: 1, position: 'relative', zIndex: 1 }}>
          <Routes>
            {/* Landing Page */}
            <Route path="/" element={<LandingPage />} />

            {/* Public Routes */}
            <Route path="/home" element={<Home />} />
            <Route path="/popular" element={<Home />} />
            <Route path="/new" element={<Home />} />
            <Route path="/communities" element={<Communities />} />
            <Route path="/r/:id" element={<Community />} />
            <Route path="/post/:id" element={<PostDetail />} />
            <Route path="/user/:id" element={<Profile />} />

            {/* Guest Only Routes */}
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <Login />
                </GuestRoute>
              }
            />
            <Route
              path="/register"
              element={
                <GuestRoute>
                  <Register />
                </GuestRoute>
              }
            />
            <Route
              path="/verify-email"
              element={
                <GuestRoute>
                  <VerifyEmail />
                </GuestRoute>
              }
            />

            {/* Protected Routes */}
            <Route
              path="/submit"
              element={
                <ProtectedRoute>
                  <CreatePost />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-community"
              element={
                <ProtectedRoute>
                  <CreateCommunity />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings/password"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            >
              <Route path="users" element={<ManageUsers />} />
              <Route path="communities" element={<ManageCommunities />} />
              <Route path="posts" element={<ManagePosts />} />
            </Route>

            {/* Catch all - redirect to landing */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Box>
      </Box>
    </Box>
  );
}

// Inner component that has access to auth context
function ThemedContent() {
  const { mode } = useThemeMode();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  // Use landing theme for landing, login, register pages
  // Use dashboard theme for authenticated pages
  const isPublicPage = ['/', '/login', '/register', '/verify-email'].includes(location.pathname);
  const useLandingTheme = isPublicPage && !isAuthenticated;

  const theme = useLandingTheme ? getDiscussifyTheme(mode) : getDashboardTheme(mode);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1F2937',
            color: '#F9FAFB',
            borderRadius: '50px',
            padding: '12px 20px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
          },
          success: {
            iconTheme: {
              primary: '#10B981',
              secondary: '#F9FAFB',
            },
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: '#F9FAFB',
            },
          },
        }}
      />
      <AppContent />
    </ThemeProvider>
  );
}

function ThemedApp() {
  const { mode } = useThemeMode();
  // Default theme for initial load
  const theme = getDiscussifyTheme(mode);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <NotificationProvider>
            <ThemedContent />
          </NotificationProvider>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

function App() {
  return (
    <ThemeModeProvider>
      <ThemedApp />
    </ThemeModeProvider>
  );
}

export default App;
