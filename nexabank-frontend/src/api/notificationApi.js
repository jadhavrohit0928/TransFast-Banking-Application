import api from './axiosInstance';
 
export const getNotifications = () => api.get('/notification');
export const markAllRead      = () => api.post('/notification/mark-read');
