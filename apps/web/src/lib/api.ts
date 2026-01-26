import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';

const API_GATEWAY_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:3000';

// Create axios instances with appropriate timeouts
export const api = axios.create({
  baseURL: API_GATEWAY_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const languageApi = axios.create({
  baseURL: API_GATEWAY_URL,
  timeout: 30000, // Longer timeout for speech processing
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Add authentication token to requests
 * Handles SSR environment safely
 */
const addAuthInterceptor = (instance: AxiosInstance) => {
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // Only access localStorage in browser environment
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    },
    (error) => Promise.reject(error)
  );
};

/**
 * Handle common API errors globally
 */
const addErrorInterceptor = (instance: AxiosInstance) => {
  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      // Handle authentication errors
      if (error.response?.status === 401) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('refresh_token');
          // Redirect to login page
          window.location.href = '/login';
        }
      }

      // Handle network errors
      if (!error.response) {
        console.error('[API] Network error:', error.message);
      }

      // Log errors in development
      if (process.env.NODE_ENV === 'development') {
        console.error('[API] Error:', {
          url: error.config?.url,
          method: error.config?.method,
          status: error.response?.status,
          message: error.message,
        });
      }

      return Promise.reject(error);
    }
  );
};

/**
 * Add request logging in development
 */
const addLoggingInterceptor = (instance: AxiosInstance) => {
  if (process.env.NODE_ENV === 'development') {
    instance.interceptors.request.use((config) => {
      console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    });
  }
};

// Apply interceptors to all instances
[api, languageApi].forEach((instance) => {
  addAuthInterceptor(instance);
  addErrorInterceptor(instance);
  addLoggingInterceptor(instance);
});

/**
 * Helper function to safely get auth token
 * Returns null in SSR environment
 */
export const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token');
  }
  return null;
};

/**
 * Helper function to set auth token
 */
export const setAuthToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth_token', token);
  }
};

/**
 * Helper function to remove auth token
 */
export const removeAuthToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
  }
};
