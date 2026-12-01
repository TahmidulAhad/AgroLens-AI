import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE_URL });

// Send camelCase: ASP.NET binds camelCase to PredictRequestDto, but the
// snake_case keys used before (soil_moisture, area_m2) do NOT bind — they
// arrived as 0. Confirmed live 1 Dec 2026: a manual prediction ran on
// Soil 0% while the slider showed 30% (temperature/humidity were fine,
// they have no underscore). This also restores the litres estimate, which
// needs the plot area.
export const predictManual = (data) => api.post('/predict', {
  soilMoisture: data.soil_moisture,
  temperature: data.temperature,
  humidity: data.humidity,
  areaM2: data.area_m2,
  source: 'manual',
});
export const getSensorHistory = (page = 1) => api.get(`/sensordata?page=${page}&pageSize=20`);
export const getLatestReading = () => api.get('/sensordata/latest');
export const getPredictionHistory = (page = 1) => api.get(`/predict?page=${page}&pageSize=20`);
export const getDevices = () => api.get('/devices');

export const getVirtualLatestReading = () => api.get('/sensordata/virtual/latest');

// Demo Device auto-prediction: the demo device's own reading, fixed 100 m²
// plot, source 'demo' so demo rows stay separate in the prediction history.
export const predictDemo = (data) => api.post('/predict', {
  soilMoisture: data.soilMoisture,
  temperature: data.temperature,
  humidity: data.humidity,
  areaM2: 100,
  source: 'demo',
});
