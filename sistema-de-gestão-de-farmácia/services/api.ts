
// src/services/api.ts
import axios from 'axios';

export const API_BASE_URL = 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token
api.interceptors.request.use((config: any) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const originalConfig = error?.config || {};

    // 401: sessão inválida
    if (status === 401) {
      localStorage.removeItem('authToken');
      window.location.hash = '/login';
      return Promise.reject(error);
    }

    // Tentativa automática com prefixo /api em 404/500 (rota incorreta)
    const shouldRetry = (status === 404 || status === 500) && !originalConfig.__retriedWithApiPrefix;
    const url = originalConfig?.url as string | undefined;
    if (shouldRetry && url) {
      try {
        let path = url;
        try {
          if (url.startsWith('http')) {
            const u = new URL(url);
            path = u.pathname + u.search + u.hash;
          }
        } catch {}

        if (path.startsWith('/') && !path.startsWith('/api/')) {
          const retriedConfig = { ...originalConfig, __retriedWithApiPrefix: true } as any;
          retriedConfig.url = path.replace(/^\//, '/api/');
          return await api.request(retriedConfig);
        }
      } catch (retryErr) {
        // ignora e cai no erro original
      }
    }

    return Promise.reject(error);
  }
);

export default api;
