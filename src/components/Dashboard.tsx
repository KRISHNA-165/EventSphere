import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useEvents } from '../hooks/useEvents';
import { Calendar, Users, TrendingUp, Award } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { profile } = useAuth();
  const { events, registrations } = useEvents();

  const userRegistrations = registrations.filter(r => r.user_id === profile?.id);
  const upcomingEvents = events.filter(e => new Date(e.event_date) > new Date());
  const totalRegistered = userRegistrations.length;
  const upcomingRegistered = userRegistrations.filter(r => 
    events.find(e => e.id === r.event_id && new Date(e.event_date) > new Date())
  ).length;

  const stats = [
    {
      title: 'Total Events',
      value: events.length,
      icon: Calendar,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Upcoming Events',
      value: upcomingEvents.length,
      icon: TrendingUp,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
    },
    {
      title: 'My Registrations',
      value: totalRegistered,
      icon: Award,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Upcoming Registered',
      value: upcomingRegistered,
      icon: Users,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
    },
  ];

  const recentRegistrations = userRegistrations
    .slice(0, 5)
    .map(registration => {
      const event = events.find(e => e.id === registration.event_id);
      return { registration, event };
    })
    .filter(({ event }) => event);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl text-white p-6">
        <h2 className="text-2xl font-bold mb-2">
          Welcome back, {profile?.full_name}!
        </h2>
        <p className="text-blue-100">
          Here's what's happening with your events and registrations.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                <stat.icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {recentRegistrations.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Registrations</h3>
          <div className="space-y-4">
            {recentRegistrations.map(({ registration, event }) => (
              <div key={registration.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <img
                    src={event!.image_url || `https://images.pexels.com/photos/1181298/pexels-photo-1181298.jpeg?auto=compress&cs=tinysrgb&w=100`}
                    alt={event!.title}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div>
                    <h4 className="font-medium text-gray-900">{event!.title}</h4>
                    <p className="text-sm text-gray-600">
                      {new Date(event!.event_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                    {registration.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};