import React from 'react';
import { useEvents } from '../hooks/useEvents';
import { useAuth } from '../hooks/useAuth';
import { EventCard } from './EventCard';
import { Calendar, BookmarkCheck } from 'lucide-react';

export const MyRegistrations: React.FC = () => {
  const { events, cancelRegistration, getUserRegistrations } = useEvents();
  const { profile } = useAuth();
  const [registrationLoading, setRegistrationLoading] = React.useState<string | null>(null);

  if (!profile) return null;

  const userRegistrations = getUserRegistrations(profile.id);
  
  const registeredEvents = userRegistrations
    .map(registration => {
      const event = events.find(e => e.id === registration.event_id);
      return { registration, event };
    })
    .filter(({ event }) => event)
    .sort((a, b) => new Date(a.event!.event_date).getTime() - new Date(b.event!.event_date).getTime());

  const upcomingRegistrations = registeredEvents.filter(
    ({ event }) => new Date(event!.event_date) > new Date()
  );

  const pastRegistrations = registeredEvents.filter(
    ({ event }) => new Date(event!.event_date) <= new Date()
  );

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

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-2">
        <BookmarkCheck className="w-6 h-6 text-blue-500" />
        <h2 className="text-2xl font-bold text-gray-900">My Registrations</h2>
        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
          {userRegistrations.length} total
        </span>
      </div>

      {registeredEvents.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No registrations yet</h3>
          <p className="text-gray-600">
            Start exploring events and register for the ones that interest you!
          </p>
        </div>
      ) : (
        <>
          {upcomingRegistrations.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">Upcoming Events</h3>
                <span className="text-sm text-gray-600">
                  {upcomingRegistrations.length} event{upcomingRegistrations.length !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {upcomingRegistrations.map(({ registration, event }) => (
                  <EventCard
                    key={registration.id}
                    event={event!}
                    registration={registration}
                    onRegister={() => {}}
                    onCancel={handleCancel}
                    loading={registrationLoading === registration.id}
                  />
                ))}
              </div>
            </div>
          )}

          {pastRegistrations.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">Past Events</h3>
                <span className="text-sm text-gray-600">
                  {pastRegistrations.length} event{pastRegistrations.length !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {pastRegistrations.map(({ registration, event }) => (
                  <EventCard
                    key={registration.id}
                    event={event!}
                    registration={registration}
                    onRegister={() => {}}
                    onCancel={handleCancel}
                    loading={false}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};