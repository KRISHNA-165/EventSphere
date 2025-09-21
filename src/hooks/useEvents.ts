import { useEffect, useState } from 'react';
import { supabase, isOfflineMode } from '../lib/supabase';

export interface Event {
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
}

export interface Registration {
  id: string;
  event_id: string;
  user_id: string;
  status: 'registered' | 'cancelled' | 'waitlist';
  registered_at: string;
}

export const useEvents = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [registrations, setRegistrations] = useState<Registration[]>([]);

  useEffect(() => {
    fetchEvents();
    fetchRegistrations();
  }, []);

  // Mock data for demo mode
  const mockEvents: Event[] = [
    {
      id: '1',
      title: 'Tech Innovation Summit 2025',
      description: 'Join us for an exciting day of cutting-edge technology presentations, networking, and hands-on workshops. Learn about the latest trends in AI, blockchain, and sustainable tech from industry leaders.',
      event_date: '2025-02-15T14:00:00Z',
      location: 'Engineering Building - Hall A',
      capacity: 150,
      registered_count: 45,
      category: 'Technology',
      image_url: 'https://images.pexels.com/photos/1181298/pexels-photo-1181298.jpeg?auto=compress&cs=tinysrgb&w=800',
      created_by: 'admin-1',
      created_at: '2025-01-01T00:00:00Z',
      updated_at: '2025-01-01T00:00:00Z'
    },
    {
      id: '2',
      title: 'Annual Career Fair',
      description: 'Meet with top employers, explore internship opportunities, and learn about career paths in various industries. Bring your resume and dress professionally for this premier networking event.',
      event_date: '2025-02-20T10:00:00Z',
      location: 'Student Center - Main Hall',
      capacity: 500,
      registered_count: 234,
      category: 'Career',
      image_url: 'https://images.pexels.com/photos/3184460/pexels-photo-3184460.jpeg?auto=compress&cs=tinysrgb&w=800',
      created_by: 'admin-1',
      created_at: '2025-01-01T00:00:00Z',
      updated_at: '2025-01-01T00:00:00Z'
    },
    {
      id: '3',
      title: 'Environmental Sustainability Workshop',
      description: 'Learn practical ways to make your lifestyle more sustainable. Topics include renewable energy, waste reduction, and eco-friendly practices for students and professionals.',
      event_date: '2025-02-25T16:00:00Z',
      location: 'Science Building - Room 301',
      capacity: 75,
      registered_count: 32,
      category: 'Environment',
      image_url: 'https://images.pexels.com/photos/1108572/pexels-photo-1108572.jpeg?auto=compress&cs=tinysrgb&w=800',
      created_by: 'admin-1',
      created_at: '2025-01-01T00:00:00Z',
      updated_at: '2025-01-01T00:00:00Z'
    }
  ];

  const fetchEvents = async () => {
    try {
      if (isOfflineMode) {
        // Demo mode - use mock data
        setTimeout(() => {
          setEvents(mockEvents);
          setLoading(false);
        }, 500);
        return;
      }

      const { data, error } = await supabase!
        .from('events')
        .select('*')
        .order('event_date', { ascending: true });

      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async () => {
    try {
      if (isOfflineMode) {
        // Demo mode - simulate some registrations
        setRegistrations([]);
        return;
      }

      const { data, error } = await supabase!
        .from('registrations')
        .select('*');

      if (error) throw error;
      setRegistrations(data || []);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    }
  };

  const registerForEvent = async (eventId: string, userId: string) => {
    const event = events.find(e => e.id === eventId);
    if (!event) throw new Error('Event not found');

    if (event.registered_count >= event.capacity) {
      throw new Error('Event is full');
    }

    if (isOfflineMode) {
      // Demo mode - simulate registration
      const newRegistration: Registration = {
        id: 'reg-' + Date.now(),
        event_id: eventId,
        user_id: userId,
        status: 'registered',
        registered_at: new Date().toISOString()
      };
      
      setRegistrations(prev => [...prev, newRegistration]);
      setEvents(prev => prev.map(e => 
        e.id === eventId 
          ? { ...e, registered_count: e.registered_count + 1 }
          : e
      ));
      
      return newRegistration;
    }

    const { data, error } = await supabase!
      .from('registrations')
      .insert({
        event_id: eventId,
        user_id: userId,
        status: 'registered',
      })
      .select()
      .single();

    if (error) throw error;

    // Refresh data
    await fetchEvents();
    await fetchRegistrations();

    return data;
  };

  const cancelRegistration = async (registrationId: string) => {
    if (isOfflineMode) {
      // Demo mode - simulate cancellation
      const registration = registrations.find(r => r.id === registrationId);
      if (registration) {
        setRegistrations(prev => prev.filter(r => r.id !== registrationId));
        setEvents(prev => prev.map(e => 
          e.id === registration.event_id 
            ? { ...e, registered_count: Math.max(0, e.registered_count - 1) }
            : e
        ));
      }
      return;
    }

    const { error } = await supabase!
      .from('registrations')
      .delete()
      .eq('id', registrationId);

    if (error) throw error;

    // Refresh data
    await fetchEvents();
    await fetchRegistrations();
  };

  const createEvent = async (eventData: Omit<Event, 'id' | 'registered_count' | 'created_at' | 'updated_at'>) => {
    if (isOfflineMode) {
      throw new Error('Event creation not available in demo mode');
    }

    const { data, error } = await supabase!
      .from('events')
      .insert(eventData)
      .select()
      .single();

    if (error) throw error;

    await fetchEvents();
    return data;
  };

  const updateEvent = async (eventId: string, updates: Partial<Event>) => {
    if (isOfflineMode) {
      throw new Error('Event updates not available in demo mode');
    }

    const { data, error } = await supabase!
      .from('events')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', eventId)
      .select()
      .single();

    if (error) throw error;

    await fetchEvents();
    return data;
  };

  const deleteEvent = async (eventId: string) => {
    if (isOfflineMode) {
      throw new Error('Event deletion not available in demo mode');
    }

    const { error } = await supabase!
      .from('events')
      .delete()
      .eq('id', eventId);

    if (error) throw error;

    await fetchEvents();
  };

  const getUserRegistration = (eventId: string, userId: string): Registration | undefined => {
    return registrations.find(r => r.event_id === eventId && r.user_id === userId);
  };

  const getUserRegistrations = (userId: string): Registration[] => {
    return registrations.filter(r => r.user_id === userId);
  };

  return {
    events,
    registrations,
    loading,
    registerForEvent,
    cancelRegistration,
    createEvent,
    updateEvent,
    deleteEvent,
    getUserRegistration,
    getUserRegistrations,
    refetch: fetchEvents,
  };
};