import api from './axiosInstance';

export const transferFunds = (data) => api.post('/transaction/transfer', data);
export const getHistory    = ()     => api.get('/transaction/history');
export const getTransaction = (id)  => api.get(`/transaction/${id}`);
