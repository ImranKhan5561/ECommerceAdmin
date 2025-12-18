import axios from 'axios';


const API_BASE_URL =  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Add auth token interceptor
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const productApi = {
  getAll: (params?: any) => api.get('/products', { params }),
  
  getById: (id: number) => api.get(`/products/${id}`),
  
  create: (data: FormData) => api.post('/products', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  
  update: (id: number, data: FormData) => api.put(`/products/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  
  delete: (id: number) => api.delete(`/products/${id}`),
  
  getAllVariants: (productId: number) => 
    api.get(`/products/${productId}/product_variants`),

  createVariant: (productId: number, data: FormData) => 
    api.post(`/products/${productId}/product_variants`, data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
    
  updateVariant: (productId: number, variantId: number, data: FormData) =>
    api.put(`/products/${productId}/product_variants/${variantId}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
    
  deleteVariant: (productId: number, variantId: number) =>
    api.delete(`/products/${productId}/product_variants/${variantId}`),
};

export const categoryApi = {
  getAll: () => api.get('/categories'),
  getById: (id: number) => api.get(`/categories/${id}`),
  create: (data: any) => api.post('/categories', data),
  update: (id: number, data: any) => api.put(`/categories/${id}`, data),
  delete: (id: number) => api.delete(`/categories/${id}`),
};


// Upload helper
export const uploadImage = async (file: File): Promise<{ id: string; url: string }> => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/uploads', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  
  return response.data;
};

export default api;