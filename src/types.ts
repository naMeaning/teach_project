export const API_BASE = 'http://localhost:3001/api';

export interface Teacher {
  id: string;
  name: string;
  avatar: string;
  subjects: string[];
  grade_range: string[];
  hourly_rate: number;
  rating: number;
  experience_years: number;
  bio: string;
  verified: boolean;
}

export interface Order {
  id: string;
  teacher_id: string;
  parent_id: string;
  subject: string;
  grade: string;
  address: string;
  schedule: string;
  hourly_rate: number;
  total_hours: number;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  message_type: 'text' | 'voice' | 'image' | 'file';
  file_url?: string;
  duration?: number;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  id: string;
  order_id: string;
  teacher_id: string;
  parent_id: string;
  created_at: string;
}

// API Response Types
export interface LoginResponse {
  success: boolean;
  userId: string;
  token: string;
}

export interface RegisterResponse {
  success: boolean;
  userId: string;
  token: string;
}

export interface CreateOrderResponse {
  success: boolean;
  order: {
    id: string;
    parent_id: string;
    teacher_id: string;
    student_id: string;
    subject: string;
    grade: string;
    lesson_type: 'single' | 'package3' | 'package5';
    total_hours: number;
    total_amount: number;
    status: 'pending';
    schedule: Array<{ start: string; end: string }>;
    created_at?: string;
  };
}