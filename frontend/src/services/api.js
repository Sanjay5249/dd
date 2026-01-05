import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:5000';

// Helper to get full avatar URL
export const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    if (avatarPath.startsWith('http')) return avatarPath;
    return `${BASE_URL}${avatarPath}`;
};

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // Only redirect if not on auth pages
            if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
    updateProfile: (data) => {
        // Check if data is FormData (for file uploads)
        if (data instanceof FormData) {
            return api.put('/auth/profile', data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
        }
        return api.put('/auth/profile', data);
    },
    updateNotificationSettings: (data) => api.put('/auth/notification-settings', data),
    updatePassword: (data) => api.put('/auth/password', data),
    getUser: (id) => api.get(`/auth/user/${id}`),
    sendVerificationCode: (email) => api.post('/auth/send-verification-code', { email }),
    verifyEmail: (email, code) => api.post('/auth/verify-email', { email, code }),
};

// Community API
export const communityAPI = {
    getAll: (params) => api.get('/communities', { params }),
    getOne: (id) => api.get(`/communities/${id}`),
    create: (data) => {
        const formData = new FormData();
        Object.keys(data).forEach(key => {
            if (data[key] !== undefined && data[key] !== null) {
                if (key === 'rules') {
                    formData.append(key, JSON.stringify(data[key]));
                } else {
                    formData.append(key, data[key]);
                }
            }
        });
        return api.post('/communities', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    update: (id, data) => {
        // Check if data is FormData (for file uploads)
        if (data instanceof FormData) {
            return api.put(`/communities/${id}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
        }
        // Otherwise convert to FormData if it contains a file
        const formData = new FormData();
        Object.keys(data).forEach(key => {
            if (data[key] !== undefined && data[key] !== null) {
                if (key === 'rules') {
                    formData.append(key, JSON.stringify(data[key]));
                } else {
                    formData.append(key, data[key]);
                }
            }
        });
        return api.put(`/communities/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    delete: (id) => api.delete(`/communities/${id}`),
    join: (id) => api.post(`/communities/${id}/join`),
    leave: (id) => api.post(`/communities/${id}/leave`),
    invite: (id, email) => api.post(`/communities/${id}/invite`, { email }),
    promote: (id, userId) => api.post(`/communities/${id}/promote`, { userId }),
    demote: (id, userId) => api.post(`/communities/${id}/demote`, { userId }),
    getMy: () => api.get('/communities/my'),
};

// Post API
export const postAPI = {
    getAll: (params) => api.get('/posts', { params }),
    getFeed: (params) => api.get('/posts/feed', { params }),
    getOne: (id) => api.get(`/posts/${id}`),
    create: (data) => {
        const formData = new FormData();
        Object.keys(data).forEach(key => {
            if (data[key] !== undefined && data[key] !== null) {
                formData.append(key, data[key]);
            }
        });
        return api.post('/posts', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    update: (id, data) => api.put(`/posts/${id}`, data),
    delete: (id) => api.delete(`/posts/${id}`),
    vote: (id, vote) => api.post(`/posts/${id}/vote`, { vote }),
    togglePin: (id) => api.post(`/posts/${id}/pin`),
};

// Comment API
export const commentAPI = {
    getByPost: (postId, params) => api.get(`/comments/post/${postId}`, { params }),
    getByUser: (userId, params) => api.get(`/comments/user/${userId}`, { params }),
    create: (data) => api.post('/comments', data),
    update: (id, content) => api.put(`/comments/${id}`, { content }),
    delete: (id) => api.delete(`/comments/${id}`),
    vote: (id, vote) => api.post(`/comments/${id}/vote`, { vote }),
};

// Notification API
export const notificationAPI = {
    getAll: (params) => api.get('/notifications', { params }),
    markAsRead: (id) => api.put(`/notifications/${id}/read`),
    markAllAsRead: () => api.put('/notifications/read-all'),
    delete: (id) => api.delete(`/notifications/${id}`),
    clearAll: () => api.delete('/notifications'),
};

// Admin API
export const adminAPI = {
    getStats: () => api.get('/admin/stats'),
    getUsers: (params) => api.get('/admin/users', { params }),
    updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),
    getCommunities: (params) => api.get('/admin/communities', { params }),
    updateCommunity: (id, data) => api.put(`/communities/${id}`, data),
    deleteCommunity: (id) => api.delete(`/admin/communities/${id}`),
    getPosts: (params) => api.get('/admin/posts', { params }),
    deletePost: (id) => api.delete(`/admin/posts/${id}`),
};

export default api;
