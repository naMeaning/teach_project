import axios from 'axios';
import { API_BASE } from './types';
import { useStore } from './store';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// 请求拦截器添加token
api.interceptors.request.use((config) => {
  const token = useStore.getState().user?.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器处理错误
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      useStore.getState().logout();
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

export const authApi = {
  register: (data: { phone: string; password: string; userType: 'parent' | 'teacher' }) =>
    api.post('/auth/register', data),
  login: (data: { phone: string; password: string }) =>
    api.post('/auth/login', data),
  sendOtp: (phone: string) =>
    api.post('/auth/send-otp', { phone }),
};

export const teacherApi = {
  getList: (params?: {
    subject?: string;
    grade?: string;
    minRate?: number;
    maxRate?: number;
    address?: string;
  }) => api.get('/teachers', { params }),
  getDetail: (id: string) => api.get(`/teacher/${id}`),
  createProfile: (data: any) => api.post('/teacher/profile', data),
  updateProfile: (data: any) => api.put('/teacher/profile', data),
};

export const orderApi = {
  create: (data: {
    teacherId: string;
    subject: string;
    grade: string;
    address: string;
    schedule: string;
    totalHours: number;
    hourlyRate: number;
  }) => api.post('/orders', data),
  getList: () => api.get('/orders'),
  getDetail: (id: string) => api.get(`/orders/${id}`),
  pay: (id: string) => api.post(`/orders/${id}/pay`),
  confirm: (id: string) => api.post(`/order-flow/${id}/confirm`),
  complete: (id: string) => api.post(`/order-flow/${id}/complete`),
  review: (id: string, data: { rating: number; content: string; tags: string[] }) =>
    api.post(`/order-flow/${id}/review`, data),
};

export const imApi = {
  createConversation: (data: { orderId: string; teacherId: string; parentId: string }) =>
    api.post('/im/conversations', data),
  sendMessage: (data: {
    conversationId: string;
    senderId: string;
    receiverId: string;
    content: string;
    messageType?: 'text' | 'voice' | 'image' | 'file';
    fileUrl?: string;
    duration?: number;
  }) => api.post('/im/messages', data),
  getMessages: (conversationId: string) =>
    api.get(`/im/conversations/${conversationId}/messages`),
  markAsRead: (messageId: string) =>
    api.post(`/im/messages/${messageId}/read`),
  exportMessages: (conversationId: string) =>
    api.post(`/im/conversations/${conversationId}/export`),
};

export default api;