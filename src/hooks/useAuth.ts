import { useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isOfflineMode } from '../lib/supabase';

// Custom hook for managing authentication state and user profile

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: 'student' | 'admin';
  student_id: string | null;
  created_at: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Handle demo mode for development/testing
    if (isOfflineMode) {
      // Demo mode - simulate loading and set demo user
      setTimeout(() => {
        const mockUser = {
          id: 'demo-user-123',
          email: 'demo@example.com',
          user_metadata: { full_name: 'Demo User' }
        } as User;
        
        const mockProfile: UserProfile = {
          id: mockUser.id,
          full_name: 'Demo User',
          email: 'demo@example.com',
          role: 'student',
          student_id: 'STU001',
          created_at: new Date().toISOString()
        };

        setUser(mockUser);
        setProfile(mockProfile);
        setLoading(false);
      }, 1000);
      return;
    }

    // Get initial session on app load
    supabase!.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for authentication state changes
    const {
      data: { subscription },
    } = supabase!.auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        await fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase!
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, fullName: string, studentId?: string) => {
    if (isOfflineMode) {
      // Demo mode - simulate successful signup
      const mockUser = {
        id: 'demo-user-' + Date.now(),
        email,
        user_metadata: { full_name: fullName }
      } as User;
      
      const mockProfile: UserProfile = {
        id: mockUser.id,
        full_name: fullName,
        email,
        role: 'student',
        student_id: studentId || null,
        created_at: new Date().toISOString()
      };

      setUser(mockUser);
      setProfile(mockProfile);
      return { user: mockUser, session: null };
    }

    const { data, error } = await supabase!.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) throw error;

    // Update profile with student ID if provided
    if (data.user && studentId) {
      await supabase!
        .from('profiles')
        .update({ student_id: studentId })
        .eq('id', data.user.id);
    }

    return data;
  };

  const signIn = async (email: string, password: string) => {
    if (isOfflineMode) {
      // Demo mode - simulate successful signin
      const mockUser = {
        id: 'demo-user-123',
        email,
        user_metadata: { full_name: 'Demo User' }
      } as User;
      
      const mockProfile: UserProfile = {
        id: mockUser.id,
        full_name: 'Demo User',
        email,
        role: 'student',
        student_id: 'STU001',
        created_at: new Date().toISOString()
      };

      setUser(mockUser);
      setProfile(mockProfile);
      return { user: mockUser, session: null };
    }

    const { data, error } = await supabase!.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (isOfflineMode) {
      // Demo mode - simulate signout
      setUser(null);
      setProfile(null);
      setSession(null);
      return;
    }

    const { error } = await supabase!.auth.signOut();
    if (error) throw error;
  };

  return {
    user,
    profile,
    session,
    loading,
    signUp,
    signIn,
    signOut,
  };
};