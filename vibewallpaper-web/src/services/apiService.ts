import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api/v1';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000, // 30 seconds timeout for image downloads
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('firebase_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('firebase_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  setAuthToken(token: string | null) {
    if (token) {
      localStorage.setItem('firebase_token', token);
      this.api.defaults.headers.Authorization = `Bearer ${token}`;
    } else {
      localStorage.removeItem('firebase_token');
      delete this.api.defaults.headers.Authorization;
    }
  }

  // Health check
  async getHealth(): Promise<AxiosResponse> {
    return this.api.get('/health');
  }

  // Wallpaper endpoints
  async getWallpapers(params: {
    limit?: number;
    offset?: number;
    source?: string;
    featured?: boolean;
    q?: string;
  } = {}): Promise<AxiosResponse> {
    return this.api.get('/wallpapers', { params });
  }

  async getWallpaperById(id: string): Promise<AxiosResponse> {
    return this.api.get(`/wallpapers/${id}`);
  }

  async searchWallpapers(query: string, params: {
    limit?: number;
    offset?: number;
    source?: string;
  } = {}): Promise<AxiosResponse> {
    return this.api.get('/wallpapers/search', { 
      params: { q: query, ...params } 
    });
  }

  async getFeaturedWallpapers(params: {
    limit?: number;
    offset?: number;
    source?: string;
  } = {}): Promise<AxiosResponse> {
    return this.api.get('/wallpapers/featured', { params });
  }

  async downloadWallpapers(data: {
    category: string;
    keyword: string;
    maxImages?: number;
    source?: string;
  }): Promise<AxiosResponse> {
    return this.api.post('/wallpapers/download', data);
  }

  // Dynamic wallpaper endpoints
  async getDynamicWallpapers(timePeriod: number, params: {
    limit?: number;
    offset?: number;
    source?: string;
  } = {}): Promise<AxiosResponse> {
    return this.api.get(`/dynamic-wallpapers/${timePeriod}`, { params });
  }

  async downloadDynamicWallpapers(timePeriod: number, data: {
    maxImages?: number;
    source?: string;
  }): Promise<AxiosResponse> {
    return this.api.post(`/dynamic-wallpapers/${timePeriod}/download`, data);
  }

  async getTimePeriodInfo(): Promise<AxiosResponse> {
    return this.api.get('/dynamic-wallpapers/info');
  }

  // Category endpoints
  async getCategories(): Promise<AxiosResponse> {
    return this.api.get('/categories');
  }

  async getCategoryById(id: string): Promise<AxiosResponse> {
    return this.api.get(`/categories/${id}`);
  }

  async createCategory(data: {
    name: string;
    description: string;
  }): Promise<AxiosResponse> {
    return this.api.post('/categories', data);
  }

  async updateCategory(id: string, data: {
    name?: string;
    description?: string;
  }): Promise<AxiosResponse> {
    return this.api.put(`/categories/${id}`, data);
  }

  async getCategoryStats(): Promise<AxiosResponse> {
    return this.api.get('/categories/stats');
  }
}

export const apiService = new ApiService();
