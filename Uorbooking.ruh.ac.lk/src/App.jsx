import React, { createContext, useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation, Navigate, Outlet } from 'react-router-dom';
import AOS from "aos";
import "aos/dist/aos.css";
import { Toaster } from "react-hot-toast";

// Components
import Navbar from './components/Navbar/Navbar';
//import Footer from './components/Footer/Footer';
import LogIn from './components/LogIn/LogIn';
import Register from './components/Register/Register';
//import ContactUs from './components/ContactUs/ContactUs';
import ProtectedRoute from './ProtectedRoute';

// Pages
import HotelLanding from './pages/HotelLanding';
import HotelSearch from './pages/HotelSearch';
import HotelDetails from './pages/HotelDetails';
import BookingPage from './pages/BookingPage';
import MyBookings from './pages/MyBookings';
import MyMeetingRooms from './pages/MyMeetingRooms';
import BookMeetingRoom from './pages/BookMeetingRoom';
import Profile from './modules/Profile';

// Admin Pages
import AdminRoutes from './AdminRoutes';
import AdminDashboard from './pages/admin/AdminDashboard';
import MeetingRooms from './pages/admin/MeetingRooms';
import MeetingRoomForm from './pages/admin/MeetingRoomForm';
import MeetingRoomDetails from './pages/admin/MeetingRoomDetails';
import Bookings from './pages/admin/Bookings';
import Users from './pages/admin/Users';
import Calendar from './pages/admin/Calendar';
import Settings from './pages/admin/Settings';
import PaymentSuccess from './components/Payment/PaymentSuccess';
import PaymentCancel from './components/Payment/PaymentCancel';
import NewAdminLayout from './components/admin/NewAdminLayout';

export const UserContext = createContext(null);

const AppContent = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('auth_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  useEffect(() => {
    AOS.init({
      offset: 100,
      duration: 800,
      easing: "ease-in-sine",
      delay: 100,
    });
    AOS.refresh();
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
  }, []);

  return (
    <div className={`min-h-screen flex flex-col ${localStorage.getItem('theme') === 'dark' ? 'dark bg-gray-900' : 'bg-white'}`}>
      <Navbar />
      <div className="flex-grow">
        <Routes>
          <Route path="/" element={<HotelLanding />} />
          <Route path="/hotels" element={<HotelSearch />} />
          <Route path="/hotels/:id" element={<HotelDetails />} />
          <Route path="/booking/:roomId" element={<BookingPage />} />
          <Route path="/my-bookings" element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          } />
          <Route path="/login" element={<LogIn />} />
          <Route path="/signup" element={<Register />} />
          
          <Route element={
            <AdminRoutes>
              <NewAdminLayout>
                <Routes>
                  <Route path="/admin" element={<Navigate to="dashboard" replace />} />
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  
                  {/* Meeting Rooms Routes - Order is important */}
                  <Route path="/admin/meeting-rooms/new" element={<MeetingRoomForm />} />
                  <Route path="/admin/meeting-rooms/edit/:id" element={<MeetingRoomForm />} />
                  <Route path="/admin/meeting-rooms/:id" element={<MeetingRoomDetails />} />
                  <Route path="/admin/meeting-rooms" element={<MeetingRooms />} />
                  
                  {/* Other Admin Routes */}
                  <Route path="/admin/bookings" element={<Bookings />} />
                  <Route path="/admin/users" element={<Users />} />
                  <Route path="/admin/settings" element={<Settings />} />
                </Routes>
              </NewAdminLayout>
            </AdminRoutes>
          } />
          <Route path="/booking-success" element={<PaymentSuccess />} />
          <Route path="/booking-cancel" element={<PaymentCancel />} />
          <Route path="/book-meeting-room/:id" element={<BookMeetingRoom />} />
        </Routes>
      </div>
      {!isAdminRoute && <Footer />}
    </div>
  );
};

const App = () => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('auth_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // AOS Initialization
  useEffect(() => {
    AOS.init({
      offset: 100,
      duration: 800,
      easing: "ease-in-sine",
      delay: 100,
    });
    AOS.refresh();
  }, []);

  // Sync theme to <html> class and localStorage so Tailwind dark mode works globally
  useEffect(() => {
    try {
      localStorage.setItem('theme', theme);
    } catch {}
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
  }, [theme]);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <div className={`min-h-screen flex flex-col ${theme === 'dark' ? 'dark bg-gray-900' : 'bg-white'}`}>
        <Toaster position="top-right" />
        {!isAdminRoute && location.pathname !== '/' && <Navbar className="z-50" theme={theme} setTheme={setTheme} />}
        <div className={`w-full ${!isAdminRoute && location.pathname !== '/' && location.pathname !== '/login' && location.pathname !== '/register' ? 'pt-16' : ''} flex-grow`}>
          <Routes>
            <Route path='/' element={<HotelLanding />} />
            <Route path='/hotels' element={<HotelSearch />} />
            <Route path='/hotel/:id' element={<HotelDetails />} />
            <Route path='/booking/:roomId' element={
              <ProtectedRoute>
                <BookingPage />
              </ProtectedRoute>
            } />
            <Route path='/my-bookings' element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            } />
            <Route path='/my-meeting-rooms' element={
              <ProtectedRoute>
                <MyMeetingRooms />
              </ProtectedRoute>
            } />
            <Route path='/my-meeting-rooms/edit/:id' element={
              <ProtectedRoute>
                <MeetingRoomForm />
              </ProtectedRoute>
            } />
            
            {/* Admin Routes */}
            <Route path="/admin" element={
              <AdminRoutes>
                <NewAdminLayout />
              </AdminRoutes>
            }>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="meeting-rooms" element={<MeetingRooms />} />
              <Route path="meeting-rooms/new" element={<MeetingRoomForm />} />
              <Route path="meeting-rooms/edit/:id" element={<MeetingRoomForm />} />
              <Route path="bookings" element={<Bookings />} />
              <Route path="users" element={<Users />} />
              <Route path="calendar" element={<Calendar />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<LogIn />} />
            {/*<Route path="/contactus" element={<ContactUs />} />*/}
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/booking-success" element={<PaymentSuccess />} />
            <Route path="/booking-cancel" element={<PaymentCancel />} />
            <Route path="/book-meeting-room/:id" element={<BookMeetingRoom />} />
          </Routes>
        </div>
        {!isAdminRoute }
      </div>
    </UserContext.Provider>
  );
};

export default App;
