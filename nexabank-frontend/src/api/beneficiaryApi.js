import api from './axiosInstance';
 
export const getBeneficiaries   = ()      => api.get('/beneficiary');
export const addBeneficiary     = (data)  => api.post('/beneficiary', data);
export const deleteBeneficiary  = (id)    => api.delete(`/beneficiary/${id}`);
