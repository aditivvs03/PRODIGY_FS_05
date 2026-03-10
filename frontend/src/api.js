import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

export const getUsers = () => API.get('/users');
export const createUser = (data) => API.post('/users', data);
export const getUser = (id) => API.get(`/users/${id}`);
export const updateUser = (id, data) => API.put(`/users/${id}`, data);
export const followUser = (id, currentUserId) => API.post(`/users/${id}/follow`, { currentUserId });
export const getSuggestions = (id) => API.get(`/users/${id}/suggestions`);

export const getFeed = (userId) => API.get(`/posts/feed/${userId}`);
export const getExplorePosts = (params) => API.get('/posts/explore', { params });
export const getTrendingTags = () => API.get('/posts/trending-tags');
export const getUserPosts = (userId) => API.get(`/posts/user/${userId}`);
export const createPost = (formData) => API.post('/posts', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const likePost = (id, userId) => API.post(`/posts/${id}/like`, { userId });
export const commentPost = (id, userId, text) => API.post(`/posts/${id}/comment`, { userId, text });
export const deletePost = (id, userId) => API.delete(`/posts/${id}`, { data: { userId } });

export const getNotifications = (userId) => API.get(`/notifications/${userId}`);
export const markNotificationsRead = (userId) => API.put(`/notifications/${userId}/read`);
export const getUnreadCount = (userId) => API.get(`/notifications/${userId}/unread-count`);
