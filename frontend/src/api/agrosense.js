import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5288/api';

const api = axios.create({ baseURL: BASE_URL });

export const predictManual = (data) => api.post('/predict', { ...data, source: 'manual' });
export const getSensorHistory = (page = 1) => api.get(`/sensordata?page=${page}&pageSize=20`);
export const getLatestReading = () => api.get('/sensordata/latest');
export const getPredictionHistory = (page = 1) => api.get(`/predict?page=${page}&pageSize=20`);
export const getDevices = () => api.get('/devices');
