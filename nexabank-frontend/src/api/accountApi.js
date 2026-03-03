import api from './axiosInstance';
 
export const createAccount   = (data) => api.post('/account/create', data);
export const getMyAccounts   = ()     => api.get('/account/my-accounts');
export const getAccount      = (id)   => api.get(`/account/${id}`);
export const hasAccount      = ()     => api.get('/account/has-account');
