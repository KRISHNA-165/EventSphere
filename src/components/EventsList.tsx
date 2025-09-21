import React, { useState, useMemo } from 'react';
import { useEvents } from '../hooks/useEvents';
import { useAuth } from '../hooks/useAuth';
import { EventCard } from './EventCard';
import { EventFilters } from './EventFilters';
import { Calendar, Search } from 'lucide-react';

export const EventsList: React.FC = () => {
  const { events, registerForEvent, cancelRegistration, getUserRegistration, loading } = useEvents();
  const { profile } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [registrationLoading, setRegistrationLoading] = useState<string | null>(null);

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(events.map(event => event.category)));
    return uniqueCategories.sort();
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           event.location.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = !selectedCategory || event.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [events, searchTerm, selectedCategory]);

  const handleRegister = async (eventId: string) => {
    if (!profile) return;
    
    setRegistrationLoading(eventId);
    try {
      await registerForEvent(eventId, profile.id);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setRegistrationLoading(null);
    }
  };

  const handleCancel = async (registrationId: string) => {
    setRegistrationLoading(registrationId);
    try {
      await cancelRegistration(registrationId);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setRegistrationLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Calendar className="w-6 h-6 text-blue-500" />
          <h2 className="text-2xl font-bold text-gray-900">All Events</h2>
        </div>
        <div className="text-sm text-gray-600">
          {filteredEvents.length} of {events.length} events
        </div>
      </div>

      <EventFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        categories={categories}
      />

      {filteredEvents.length === 0 ? (
        <div className="text-center py-12">
          <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
          <p className="text-gray-600">
            {searchTerm || selectedCategory
              ? 'Try adjusting your search criteria'
              : 'No events are currently available'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const registration = profile ? getUserRegistration(event.id, profile.id) : undefined;
            return (
              <EventCard
                key={event.id}
                event={event}
                registration={registration}
                onRegister={handleRegister}
                onCancel={handleCancel}
                loading={registrationLoading === event.id || registrationLoading === registration?.id}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};