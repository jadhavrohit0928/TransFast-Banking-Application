import api from './axiosInstance';
 
export const getKycStatus    = ()    => api.get('/kyc/status');
export const verifyAadhaar   = (num) => api.post('/kyc/aadhaar', JSON.stringify(num));
export const verifyPan       = (num) => api.post('/kyc/pan', JSON.stringify(num));
