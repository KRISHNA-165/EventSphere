import { createClient } from '@supabase/supabase-js';

// Get Supabase configuration from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if we're in demo mode (using placeholder values)
// This allows the app to run without a real Supabase instance for development
const isDemoMode = supabaseUrl === 'https://your-project.supabase.co' || 
                   supabaseAnonKey === 'your-anon-key-here' ||
                   !supabaseUrl || !supabaseAnonKey;

// Create a mock client for demo mode or real client for production
export const supabase = isDemoMode 
  ? null 
  : createClient(supabaseUrl, supabaseAnonKey);

export const isOfflineMode = isDemoMode;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          role: 'student' | 'admin';
          student_id: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          role?: 'student' | 'admin';
          student_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          role?: 'student' | 'admin';
          student_id?: string | null;
          created_at?: string;
        };
      };
      events: {
        Row: {
          id: string;
          title: string;
          description: string;
          event_date: string;
          location: string;
          capacity: number;
          registered_count: number;
          category: string;
          image_url: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          event_date: string;
          location: string;
          capacity: number;
          registered_count?: number;
          category: string;
          image_url?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          event_date?: string;
          location?: string;
          capacity?: number;
          registered_count?: number;
          category?: string;
          image_url?: string | null;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      registrations: {
        Row: {
          id: string;
          event_id: string;
          user_id: string;
          status: 'registered' | 'cancelled' | 'waitlist';
          registered_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          user_id: string;
          status?: 'registered' | 'cancelled' | 'waitlist';
          registered_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          user_id?: string;
          status?: 'registered' | 'cancelled' | 'waitlist';
          registered_at?: string;
        };
      };
    };
  };
};