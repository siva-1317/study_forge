import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const API = axios.create({ baseURL });

API.interceptors.request.use((request) => {
  const rawUser = localStorage.getItem('user');
  if (rawUser) {
    const user = JSON.parse(rawUser);
    request.headers.Authorization = `Bearer ${user.token}`;
  }

  return request;
});

export const login = (formData) => API.post('/auth/login', formData);
export const register = (formData) => API.post('/auth/register', formData);
export const getProfile = () => API.get('/auth/profile');
export const updateSettings = (settings) => API.patch('/auth/profile/settings', settings);

export const fetchSubjects = () => API.get('/subjects');
export const fetchSubject = (subjectId) => API.get(`/subjects/${subjectId}`);
export const createSubject = (subject) => API.post('/subjects', subject);
export const uploadFile = (subjectId, formData) => API.post(`/subjects/${subjectId}/upload`, formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const deleteSubjectFile = (subjectId, fileId) => API.delete(`/subjects/${subjectId}/files/${fileId}`);
export const generateStudyGuide = (subjectId, payload) => API.post(`/subjects/${subjectId}/study-guide`, payload);
export const fetchTests = (subjectId) => API.get(`/subjects/${subjectId}/tests`);
export const generateTest = (subjectId, payload) => API.post(`/subjects/${subjectId}/tests`, payload);
export const submitTest = (subjectId, testId, answers) => API.post(`/subjects/${subjectId}/tests/${testId}/submit`, { answers });

export const sendChatMessage = (subjectId, message) => API.post(`/chat/${subjectId}`, { message });
export const fetchChatHistory = (subjectId) => API.get(`/chat/${subjectId}`);

export default API;
