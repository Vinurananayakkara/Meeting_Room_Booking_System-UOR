import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaUsers, 
  FaHotel, 
  FaDoorOpen, 
  FaCalendarAlt,
  FaPlusCircle,
  FaList
} from 'react-icons/fa';
import 'react-calendar/dist/Calendar.css';
import api from '../utils/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    users: 0,
    hotels: 0,
    meetingRooms: 0,
    availableRooms: 0,
    bookedRooms: 0,
    recentBookings: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch all required data in parallel
        const [
          usersRes, 
          hotelsRes, 
          meetingRoomsRes, 
          meetingBookingsRes,
          reservationsRes
        ] = await Promise.all([
          api.get('/users').catch(err => {
            console.error('Error fetching users:', err);
            return { data: { data: [], count: 0 } };
          }),
          api.get('/hotels').catch(err => {
            console.error('Error fetching hotels:', err);
            return { data: { data: [] } };
          }),
          api.get('/meeting-rooms').catch(err => {
            console.error('Error fetching meeting rooms:', err);
            return { data: { data: [] } };
          }),
          api.get('/meeting-rooms/bookings').catch(err => {
            console.error('Error fetching meeting room bookings:', err);
            return { data: { data: [] } };
          }),
          api.get('/reservations').catch(err => {
            console.error('Error fetching reservations:', err);
            return { data: { data: [] } };
          })
        ]);

        const users = usersRes.data?.data || usersRes.data || [];
        const hotels = hotelsRes.data?.data || hotelsRes.data || [];
        const meetingRooms = meetingRoomsRes.data?.data || meetingRoomsRes.data || [];
        const meetingBookings = meetingBookingsRes.data?.data || meetingBookingsRes.data || [];
        const reservations = reservationsRes.data?.data || reservationsRes.data || [];
        
        // Get current date in YYYY-MM-DD format
        const today = new Date().toISOString().split('T')[0];
        
        // Filter active meeting room bookings (today's and future bookings)
        const activeMeetingBookings = meetingBookings.filter(
          booking => booking.date >= today && booking.status !== 'cancelled'
        );
        
        // Get unique booked room IDs from meeting room bookings
        const bookedRoomIds = [...new Set(activeMeetingBookings.map(b => b.room?._id || b.room))];
        
        // Calculate available and booked rooms
        const availableRooms = meetingRooms.filter(
          room => !bookedRoomIds.includes(room._id) && room.status !== 'maintenance'
        ).length;

        // Combine and format recent bookings (both meeting room bookings and hotel reservations)
        const recentMeetingBookings = activeMeetingBookings.slice(0, 5).map(booking => ({
          _id: booking._id,
          type: 'meeting-room',
          roomName: booking.room?.name || 'Unknown Room',
          userName: booking.user ? `${booking.user.firstName || ''} ${booking.user.lastName || ''}`.trim() : 'Unknown User',
          userEmail: booking.user?.email || '',
          date: booking.date,
          startTime: booking.startTime,
          endTime: booking.endTime,
          status: booking.status,
          createdAt: booking.createdAt
        }));

        const recentReservations = reservations.slice(0, 5).map(reservation => ({
          _id: reservation._id,
          type: 'hotel',
          roomName: reservation.room?.roomType || reservation.room?.roomNumber || 'Unknown Room',
          userName: reservation.user ? `${reservation.user.firstName || ''} ${reservation.user.lastName || ''}`.trim() : 'Unknown User',
          userEmail: reservation.user?.email || '',
          date: reservation.checkInDate,
          status: reservation.status,
          createdAt: reservation.createdAt
        }));

        // Combine and sort by creation date
        const allRecentBookings = [...recentMeetingBookings, ...recentReservations]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);

        setStats({
          users: usersRes.data?.total || (Array.isArray(users) ? users.length : 0),
          hotels: Array.isArray(hotels) ? hotels.length : 0,
          meetingRooms: Array.isArray(meetingRooms) ? meetingRooms.length : 0,
          availableRooms,
          bookedRooms: bookedRoomIds.length,
          recentBookings: allRecentBookings
        });
        
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="admin-container">
        {/* Hero Header */}
        <div className="rounded-2xl bg-gradient-to-r from-brightBlue to-tealBlue text-white p-6 mb-8 shadow-xl">
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-white/90 mt-1">Overview of users, rooms and bookings at a glance</p>
        </div>
      
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Users" 
          value={stats.users} 
          icon={<FaUsers className="h-6 w-6" />} 
          color="blue"
        />
        
        <StatCard 
          title="Available Rooms" 
          value={stats.availableRooms} 
          icon={<FaDoorOpen className="h-6 w-6" />} 
          color="green"
          onClick={() => navigate('/admin/meeting-rooms?status=available')}
        />
        
        <StatCard 
          title="Booked Rooms" 
          value={stats.bookedRooms} 
          icon={<FaCalendarAlt className="h-6 w-6" />} 
          color="purple"
          onClick={() => navigate('/admin/meeting-rooms?status=booked')}
        />
        
        <StatCard 
          title="Total Meeting Rooms" 
          value={stats.meetingRooms} 
          icon={<FaHotel className="h-6 w-6" />} 
          color="yellow"
        />
        </div>
      
        {/* Quick Actions */}
        <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <ActionButton 
            icon={<FaPlusCircle className="h-5 w-5 mr-2" />}
            label="Add Meeting Room"
            onClick={() => navigate('/admin/meeting-rooms/new')}
          />
          <ActionButton 
            icon={<FaList className="h-5 w-5 mr-2" />}
            label="View All Bookings"
            onClick={() => navigate('/admin/bookings')}
          />
          <ActionButton 
            icon={<FaUsers className="h-5 w-5 mr-2" />}
            label="Manage Users"
            onClick={() => navigate('/admin/users')}
          />
          <ActionButton 
            icon={<FaCalendarAlt className="h-5 w-5 mr-2" />}
            label="Calendar View"
            onClick={() => navigate('/admin/calendar')}
          />
          </div>
        </div>
      
        {/* Recent Bookings */}
        <div className="glass-card p-6 rounded-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Recent Bookings</h2>
          <button 
            onClick={() => navigate('/admin/bookings')}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View All
          </button>
        </div>
        
        {stats.recentBookings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booked By</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stats.recentBookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-gray-50 cursor-pointer" onClick={() => {
                    if (booking.type === 'meeting-room') {
                      navigate(`/admin/meeting-rooms`);
                    } else {
                      navigate(`/admin/bookings`);
                    }
                  }}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {booking._id.substring(0, 8)}...
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {booking.roomName || 'N/A'}
                      {booking.type === 'meeting-room' && (
                        <span className="ml-2 text-xs text-gray-400">(Meeting Room)</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{booking.userName || 'N/A'}</div>
                      <div className="text-sm text-gray-500">{booking.userEmail || ''}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {booking.type === 'meeting-room' 
                        ? `${booking.date} ${booking.startTime}-${booking.endTime}`
                        : new Date(booking.date).toLocaleDateString()
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        booking.status === 'confirmed' 
                          ? 'bg-green-100 text-green-800' 
                          : booking.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : booking.status === 'cancelled'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No recent bookings found
          </div>
        )}
        </div>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, icon, color, onClick }) => {
  const colors = {
    blue: { grad: 'from-brightBlue to-tealBlue', text: 'text-brightBlue' },
    green: { grad: 'from-green-500 to-emerald-500', text: 'text-green-600' },
    purple: { grad: 'from-purple-500 to-fuchsia-500', text: 'text-purple-600' },
    yellow: { grad: 'from-amber-400 to-yellow-500', text: 'text-yellow-600' },
  };

  return (
    <div 
      onClick={onClick}
      className={`glass-card p-6 rounded-xl cursor-pointer hover-float`}
    >
      <div className="flex items-center">
        <div className={`mr-4`}>
          <div className={`p-3 rounded-xl bg-white ring-8 ring-white/60 shadow-sm`}>
            <div className={`bg-gradient-to-br ${colors[color].grad} text-white rounded-lg p-2`}>
              {icon}
            </div>
          </div>
        </div>
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          <p className="text-3xl font-semibold tracking-tight">{value}</p>
        </div>
      </div>
    </div>
  );
};

// Action Button Component
const ActionButton = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center justify-center p-4 glass-card rounded-xl hover-float"
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

export default Dashboard;
