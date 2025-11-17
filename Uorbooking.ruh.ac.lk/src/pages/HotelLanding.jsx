import React, { useEffect, useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { FaHotel, FaSearch, FaCalendarAlt, FaStar, FaMapMarkerAlt, FaChevronLeft, FaChevronRight, FaBuilding } from 'react-icons/fa';
import AOS from 'aos';
import { UserContext } from '../App';
import { getNavLinks } from '../components/Navbar/Navbar';
import { logout } from '../hooks/Logout';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { HiMenuAlt1, HiMenuAlt3 } from 'react-icons/hi';
import Dialog from "@mui/material/Dialog";
import { Button } from "@mui/material";

//import HotelDeals from '../components/HotelDeals/HotelDeals';
import WaveButton from '../components/UI/WaveButton';

const HotelLanding = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [navbarHover, setNavbarHover] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [hasAssignedRooms, setHasAssignedRooms] = useState(false);
  const [assignedRooms, setAssignedRooms] = useState([]);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const { user, setUser } = useContext(UserContext);
  const navigate = useNavigate();

  const loggeduser = JSON.parse(localStorage.getItem("auth_user") || 'null');

  const slides = [
    {
      image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1920',
      title: 'Book Your Meeting Room',
      subtitle: 'Reserve meeting rooms at University of Ruhuna for lectures, seminars, and conferences.'
    },
    {
      image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1920',
      title: 'Modern Facilities',
      subtitle: 'Equipped with projectors, whiteboards, and high-speed WiFi for productive meetings.'
    },
    {
      image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1920',
      title: 'Flexible Spaces',
      subtitle: 'Choose from small discussion rooms to large conference halls.'
    },
    {
      image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1920',
      title: 'Easy Booking',
      subtitle: 'Simple and fast booking system for all university staff .'
    }
  ];

  useEffect(() => {
    AOS.init({ duration: 1000, once: true, easing: 'ease-out-cubic' });
    
    // Auto-slide every 6 seconds for smoother experience
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    
    return () => clearInterval(interval);
  }, []);

  // Check if user has assigned meeting rooms
  useEffect(() => {
    const checkAssignedRooms = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) {
          setHasAssignedRooms(false);
          setAssignedRooms([]);
          return;
        }

        const api = (await import('../utils/api')).default;
        const response = await api.get('/meeting-rooms/my-rooms');
        const rooms = response.data?.data || [];
        setAssignedRooms(rooms);
        setHasAssignedRooms(rooms.length > 0);
      } catch (error) {
        // If unauthorized or error, user doesn't have assigned rooms
        setHasAssignedRooms(false);
        setAssignedRooms([]);
      }
    };

    if (user || loggeduser) {
      checkAssignedRooms();
    } else {
      setHasAssignedRooms(false);
      setAssignedRooms([]);
    }
  }, [user, loggeduser]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleLogout = () => {
    logout();
    setUser && setUser(null);
    setLogoutOpen(false);
    navigate('/');
    window.location.reload();
  };

  const handleLogoutClick = () => {
    setLogoutOpen(true);
  };

  const handleLogoutClose = () => {
    setLogoutOpen(false);
  };

  const features = [
    {
      icon: <FaHotel className="text-5xl text-blue-600" />,
      title: "Meeting Rooms",
      description: "Three well-equipped meeting rooms for all your academic needs"
    },
    {
      icon: <FaSearch className="text-5xl text-blue-600" />,
      title: "Easy Search",
      description: "Find available meeting rooms with our simple search system"
    },
    {
      icon: <FaCalendarAlt className="text-5xl text-blue-600" />,
      title: "Instant Booking",
      description: "Book your meeting room instantly with real-time availability"
    },
    {
      icon: <FaStar className="text-5xl text-blue-600" />,
      title: "Easy Booking",
      description: "Simple and convenient booking process for all university members"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section - Slideshow */}
      <section className="relative h-screen overflow-hidden">
        {/* Custom Navbar inside Slideshow */}
        <nav 
          className={`absolute top-0 left-0 right-0 z-30 transition-all duration-300 ${
            navbarHover 
              ? 'bg-black bg-opacity-70 backdrop-blur-md' 
              : 'bg-black bg-opacity-30 backdrop-blur-sm'
          }`}
          onMouseEnter={() => setNavbarHover(true)}
          onMouseLeave={() => setNavbarHover(false)}
        >
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            {/* Logo */}
            <Link to="/">
              <div className="text-2xl font-bold font-elegant tracking-wide text-white hover:scale-110 transition-transform duration-300 cursor-pointer drop-shadow-lg">
                UOR Booking
              </div>
            </Link>
            
            {/* Navigation Links (Desktop) */}
            <div className="hidden md:flex items-center space-x-8">
              <ul className="flex gap-8">
                {getNavLinks(hasAssignedRooms).map((data) => (
                  <li key={data.id}>
                    <Link
                      className="inline-flex items-center gap-2 py-2 px-4
                       rounded-full text-sm font-medium tracking-wide text-white
                       hover:text-white hover:bg-white hover:bg-opacity-20
                       transform hover:scale-105 transition-all duration-300 ease-in-out backdrop-blur-sm border-none outline-none focus:outline-none"
                      to={data.link}
                    >
                      {data.icon}
                      {data.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Icons for User Login */}
            <div className="flex items-center space-x-4">
              {/* Book Now Button */}
              <Link
                to="/hotels"
                className="hidden md:inline-flex items-center gap-2 px-6 py-2 text-white rounded-full font-semibold transition-all duration-300 transform hover:scale-105 hover:bg-white hover:bg-opacity-20 backdrop-blur-sm border-none outline-none focus:outline-none"
              >
                <BookmarkIcon sx={{ fontSize: 20 }} />
                Book Now
              </Link>

              
             

              {/* User Login Icon */}
              {user ? (
                <div className="text-white">
                  <div className="dropdown dropdown-end">
                    <button 
                      tabIndex={0} 
                      className="inline-flex items-center gap-2 px-4 py-2 text-white rounded-full hover:bg-white hover:bg-opacity-20 backdrop-blur-sm transition-all duration-300 cursor-pointer border-none outline-none focus:outline-none"
                    >
                      <AccountCircleIcon sx={{ fontSize: 24 }} />
                      <span className="hidden lg:inline text-sm font-medium">Profile</span>
                    </button>
                    <ul 
                      tabIndex={0}
                      className="dropdown-content menu bg-black bg-opacity-95 backdrop-blur-md text-white rounded-lg z-[100] w-52 p-2 shadow-xl border border-white border-opacity-20 mt-2"
                    >
                      <li>
                        <Link 
                          to="/profile"
                          className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg px-4 py-2 transition-all duration-300"
                        >
                          Profile
                        </Link>
                      </li>
                      <li>
                        <div 
                          onClick={handleLogoutClick}
                          className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg px-4 py-2 transition-all duration-300 cursor-pointer"
                        >
                          Logout
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
              ) : (
                <Link to="/login" className="text-white hover:text-blue-300 transition-colors duration-300 p-2 rounded-full hover:bg-white hover:bg-opacity-20 backdrop-blur-sm border-none outline-none focus:outline-none">
                  <AccountCircleIcon sx={{ fontSize: 24 }} />
                </Link>
              )}

              {/* Mobile Menu Toggle Icon */}
              <button 
                onClick={() => setShowMenu(!showMenu)} 
                className="md:hidden text-2xl text-white hover:text-blue-300 transition-colors duration-300 border-none outline-none focus:outline-none bg-transparent"
              >
                {showMenu ? <HiMenuAlt1/> : <HiMenuAlt3/>}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {showMenu && (
            <div className="md:hidden bg-black bg-opacity-90 backdrop-blur-md border-t border-white border-opacity-20">
              <div className="container mx-auto px-4 py-4">
                <ul className="flex flex-col gap-4">
                  {getNavLinks(hasAssignedRooms).map((data) => (
                    <li key={data.id}>
                      <Link
                        className="inline-flex items-center gap-2 py-2 px-4 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-all duration-300"
                        to={data.link}
                        onClick={() => setShowMenu(false)}
                      >
                        {data.icon}
                        {data.name}
                      </Link>
                    </li>
                  ))}
                  {user && (
                    <>
                      <li>
                        <Link
                          to="/profile"
                          className="inline-flex items-center gap-2 py-2 px-4 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-all duration-300"
                          onClick={() => setShowMenu(false)}
                        >
                          <AccountCircleIcon sx={{ fontSize: 20 }} />
                          Profile
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/my-bookings"
                          className="inline-flex items-center gap-2 py-2 px-4 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-all duration-300"
                          onClick={() => setShowMenu(false)}
                        >
                          <BookmarkIcon sx={{ fontSize: 20 }} />
                          My Bookings
                        </Link>
                      </li>
                      <li>
                        <div
                          onClick={() => {
                            setShowMenu(false);
                            handleLogoutClick();
                          }}
                          className="inline-flex items-center gap-2 py-2 px-4 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-all duration-300 cursor-pointer"
                        >
                          <AccountCircleIcon sx={{ fontSize: 20 }} />
                          Logout
                        </div>
                      </li>
                    </>
                  )}
                  <li>
                    <Link
                      to="/hotels"
                      className="inline-flex items-center gap-2 py-2 px-4 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-all duration-300"
                      onClick={() => setShowMenu(false)}
                    >
                      <BookmarkIcon sx={{ fontSize: 20 }} />
                      Book Now
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </nav>

        {/* Slides */}
        {slides.map((slide, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: currentSlide === index ? 1 : 0 }}
            transition={{ duration: 1.0, ease: [0.43, 0.13, 0.23, 0.96] }}
            className={`absolute inset-0 ${currentSlide === index ? 'z-10' : 'z-0'}`}
          >
            {/* Image with Ken Burns effect */}
            <div
              className="absolute inset-0 bg-cover bg-center kenburns"
              style={{ backgroundImage: `url('${slide.image}')` }}
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
            <div className="h-full flex items-center justify-center">
              <div className="text-center text-white px-4 z-10">
                <motion.h1
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ 
                    y: currentSlide === index ? 0 : 30, 
                    opacity: currentSlide === index ? 1 : 0 
                  }}
                  transition={{ 
                    delay: 0.3, 
                    duration: 0.8,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  className="text-5xl md:text-6xl font-elegant font-bold mb-6 drop-shadow-lg"
                >
                  {slide.title}
                </motion.h1>
                <motion.p
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ 
                    y: currentSlide === index ? 0 : 30, 
                    opacity: currentSlide === index ? 1 : 0 
                  }}
                  transition={{ 
                    delay: 0.5, 
                    duration: 0.8,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  className="text-lg md:text-xl mb-8 max-w-2xl mx-auto drop-shadow-md"
                >
                  {slide.subtitle}
                </motion.p>
                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ 
                    y: currentSlide === index ? 0 : 30, 
                    opacity: currentSlide === index ? 1 : 0 
                  }}
                  transition={{ 
                    delay: 0.7, 
                    duration: 0.8,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  className="flex flex-col sm:flex-row gap-4 justify-center"
                >
                  <WaveButton to="/hotels" className="shadow-lg">
                    Explore Hotels
                  </WaveButton>
                  <Link
                    to="/hotels"
                    className="bg-white text-blue-600 px-8 py-3 rounded-full text-sm font-semibold hover:bg-blue-50 transition-all duration-300 transform hover:scale-110 shadow-lg border-2 border-white hover:border-blue-600"
                  >
                    Book Now
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>
        ))}

        {/* Arrow Buttons */}
        <button
          onClick={prevSlide}
          className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 bg-white bg-opacity-30 hover:bg-opacity-50 text-white p-3 md:p-4 rounded-full transition-all duration-300 transform hover:scale-110 backdrop-blur-sm"
          aria-label="Previous slide"
        >
          <FaChevronLeft className="text-xl md:text-2xl" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 bg-white bg-opacity-30 hover:bg-opacity-50 text-white p-3 md:p-4 rounded-full transition-all duration-300 transform hover:scale-110 backdrop-blur-sm"
          aria-label="Next slide"
        >
          <FaChevronRight className="text-xl md:text-2xl" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                currentSlide === index 
                  ? 'bg-white w-8' 
                  : 'bg-white bg-opacity-50 hover:bg-opacity-75'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

      </section>

      {/* Logout Dialog */}
      <Dialog open={logoutOpen} onClose={handleLogoutClose}>
        <div className="w-[35rem] h-[10rem] px-6 py-4 bg-white rounded-md flex flex-col justify-between items-start">
          <span className="text-2xl font-bold">Logout</span>
          <p>Are you sure you want to logout from this account?</p>
          <div className="w-full flex justify-end items-center gap-4">
            <Button variant='outlined' color='error' onClick={handleLogoutClose}>Cancel</Button>
            <Button variant='contained' color='error' onClick={handleLogout}>Logout</Button>
          </div>
        </div>
      </Dialog>
     
    </div>
  );
};

export default HotelLanding;
