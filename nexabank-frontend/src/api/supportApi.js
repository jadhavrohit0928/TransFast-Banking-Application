import api from './axiosInstance';
 
export const getTickets    = ()     => api.get('/support');
export const createTicket  = (data) => api.post('/support', data);
