import api from '../utils/api';

export const getNotes = (directoryId, page = 1, limit = 20) =>
  api.get('/notes', { params: { directory_id: directoryId, page, limit } });
export const createNote = (data) => api.post('/notes', data);
export const updateNote = (id, data) => api.put(`/notes/${id}`, data);
export const deleteNote = (id) => api.delete(`/notes/${id}`);
