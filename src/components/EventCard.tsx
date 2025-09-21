import React from 'react';
import { Event, Registration } from '../hooks/useEvents';
import { useAuth } from '../hooks/useAuth';
import { Calendar, MapPin, Users, Clock, CheckCircle, XCircle } from 'lucide-react';

interface EventCardProps {
  event: Event;
  registration?: Registration;
  onRegister: (eventId: string) => void;
  onCancel: (registrationId: string) => void;
  loading?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  registration,
  onRegister,
  onCancel,
  loading = false,
}) => {
  const { profile } = useAuth();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const isEventFull = event.registered_count >= event.capacity;
  const isEventPast = new Date(event.event_date) < new Date();
  const spotsLeft = event.capacity - event.registered_count;

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Technology': 'bg-blue-100 text-blue-800',
      'Career': 'bg-green-100 text-green-800',
      'Environment': 'bg-emerald-100 text-emerald-800',
      'Leadership': 'bg-purple-100 text-purple-800',
      'Health': 'bg-pink-100 text-pink-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const handleAction = () => {
    if (registration) {
      onCancel(registration.id);
    } else {
      onRegister(event.id);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group hover:transform hover:scale-105">
      <div className="relative">
        <img
          src={event.image_url || `https://images.pexels.com/photos/1181298/pexels-photo-1181298.jpeg?auto=compress&cs=tinysrgb&w=800`}
          alt={event.title}
          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-4 left-4">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(event.category)}`}>
            {event.category}
          </span>
        </div>
        {registration && (
          <div className="absolute top-4 right-4">
            <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
              <CheckCircle className="w-3 h-3" />
              <span>Registered</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
          {event.title}
        </h3>
        
        <p className="text-gray-600 mb-4 line-clamp-3">
          {event.description}
        </p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-gray-500 text-sm">
            <Calendar className="w-4 h-4 mr-2 text-blue-500" />
            <span>{formatDate(event.event_date)}</span>
          </div>
          
          <div className="flex items-center text-gray-500 text-sm">
            <Clock className="w-4 h-4 mr-2 text-blue-500" />
            <span>{formatTime(event.event_date)}</span>
          </div>

          <div className="flex items-center text-gray-500 text-sm">
            <MapPin className="w-4 h-4 mr-2 text-blue-500" />
            <span>{event.location}</span>
          </div>

          <div className="flex items-center text-gray-500 text-sm">
            <Users className="w-4 h-4 mr-2 text-blue-500" />
            <span>
              {event.registered_count}/{event.capacity} registered
              {spotsLeft > 0 && (
                <span className="text-green-600 ml-1">
                  ({spotsLeft} spots left)
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Registration Progress Bar */}
        <div className="mb-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                isEventFull ? 'bg-red-500' : 'bg-blue-500'
              }`}
              style={{ width: `${(event.registered_count / event.capacity) * 100}%` }}
            />
          </div>
        </div>

        {profile?.role === 'student' && (
          <div className="flex space-x-2">
            {!isEventPast ? (
              <button
                onClick={handleAction}
                disabled={loading || (!registration && isEventFull)}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
                  registration
                    ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                    : isEventFull
                    ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-500 text-white hover:bg-blue-600 hover:transform hover:scale-105'
                }`}
              >
                {loading ? (
                  <span>Processing...</span>
                ) : registration ? (
                  <>
                    <XCircle className="w-4 h-4" />
                    <span>Cancel Registration</span>
                  </>
                ) : isEventFull ? (
                  <span>Event Full</span>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Register Now</span>
                  </>
                )}
              </button>
            ) : (
              <div className="flex-1 py-2 px-4 rounded-lg bg-gray-100 text-gray-500 text-center font-medium">
                Event Ended
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};