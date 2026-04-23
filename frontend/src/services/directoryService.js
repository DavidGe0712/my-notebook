import api from '../utils/api';

export const getDirectories = () => api.get('/directories');
export const createDirectory = (data) => api.post('/directories', data);
export const updateDirectory = (id, data) => api.put(`/directories/${id}`, data);
export const deleteDirectory = (id) => api.delete(`/directories/${id}`);
