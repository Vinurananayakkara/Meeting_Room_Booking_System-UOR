import React, {useContext, useEffect, useState} from 'react';
import { HiMenuAlt1, HiMenuAlt3 } from 'react-icons/hi';
import ResponsiveMenu from './ResponsiveMenu';
import { FaBuilding } from 'react-icons/fa';
import { Link } from 'react-router-dom'; 
import { UserContext } from '../../App';
import {logout} from "../../hooks/Logout.js";
import { Button } from '@mui/material';
import Dialog from "@mui/material/Dialog";
import HomeIcon from '@mui/icons-material/Home';
import HotelIcon from '@mui/icons-material/Hotel';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';


const baseNavLinks = [
  { id: '1', name: 'HOME', link: '/', icon: <HomeIcon sx={{ fontSize: 20 }} /> },
  { id: '2', name: 'MEETING ROOMS', link: '/hotels', icon: <HotelIcon sx={{ fontSize: 20 }} /> },
  { id: '3', name: 'MY BOOKINGS', link: '/my-bookings', icon: <BookmarkIcon sx={{ fontSize: 20 }} /> },
];

export const NavLinks = baseNavLinks;

// Navigation Links Array - will be dynamically updated
export const getNavLinks = (hasAssignedRooms) => {
  const links = [...baseNavLinks];
  
  if (hasAssignedRooms) {
    links.push({ 
      id: '4', 
      name: 'MY ROOMS', 
      link: '/my-meeting-rooms', 
      icon: <FaBuilding size={20} /> 
    });
  }
  
  return links;
};


//logout


const Navbar = ({ theme, setTheme }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [hasAssignedRooms, setHasAssignedRooms] = useState(false);
  const [assignedRooms, setAssignedRooms] = useState([]);
  const { user, setUser } = useContext(UserContext);

  const loggeduser = JSON.parse(localStorage.getItem("auth_user"));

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

        const api = (await import('../../utils/api')).default;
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

  const toggleMenu = () => {
    setShowMenu(!showMenu);
  };

  const handleLogout = () => {
    logout();
    setUser && setUser(null);
    handleClose();
  }

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
      setOpen(false);
  }

  return (
      <nav className="shadow-md bg-white dark:bg-dark dark:text-white duration-300 h-20 z-50 animate-fadeInDown">
        <div className="container mx-auto p-4 flex justify-between items-center">
          {/* Logo */}
          <Link to="/">
            <div className="text-2xl font-bold font-elegant tracking-wide hover:scale-110 transition-transform duration-300 cursor-pointer">UOR Booking</div>
          </Link>
          {/* Navigation Links (Desktop) */}
          <div className="hidden md:flex items-center space-x-8">
            <ul className="flex gap-8">
              {getNavLinks(hasAssignedRooms).map((data) => (
                  <li key={data.id}>
                    <Link
                        className="inline-flex items-center gap-2 py-2 px-4 border-2 border-transparent
                         rounded-full text-sm font-medium tracking-wide text-gray-700 
                         dark:text-gray-300 hover:text-white hover:bg-black hover:border-black 
                         transform hover:scale-103 transition-all duration-300 ease-in-out"
                        to={data.link}
                    >
                      {data.icon}
                      {data.name}
                    </Link>
                  </li>
              ))}
            </ul>
          </div>

          {/* Icons for Theme Toggle and User Login */}
          <div className="flex items-center space-x-4">
            {/* Book Now Button */}
            <Link
              to="/hotels"
              className="hidden md:inline-flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <BookmarkIcon sx={{ fontSize: 20 }} />
              Book Now
            </Link>
            
            
            {/* User Login Icon */}
            {user ?
                (<div className='text-black mt-1'>

                    <div className="dropdown dropdown-end">
                        <div tabIndex={0} className="size-6 dark:text-white">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}
                                 stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round"
                                      d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z"/>
                            </svg>
                        </div>
                        <ul tabIndex={0}
                            className="dropdown-content menu bg-base-100 dark:bg-black dark:text-white rounded-box z-[1] w-52 p-2 shadow">
                            <li><Link to="profile">
                                <div>Profile</div>
                            </Link>
                            </li>
                            <li>
                                <div onClick={handleClickOpen}>Logout</div>
                            </li>
                        </ul>
                    </div>

                </div>) :
                (
                <Link to="/login" className="text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors duration-300">
                    <AccountCircleIcon sx={{ fontSize: 24 }} />
                </Link>
                )
            }


              {/* Mobile Menu Toggle Icon */}
              <button onClick={toggleMenu} className="md:hidden text-2xl">
              {showMenu ? <HiMenuAlt1/> : <HiMenuAlt3/>}
            </button>
          </div>
        </div>

        {/*LogOut Message*/}
        <Dialog 
        
        open={open}
        onClose={handleClose}
        >
          <div className="w-[35rem] h-[10rem] px-6 py-4  bg-white rounded-md flex flex-col justify-between items-start ">
             
                  <span className="text-2xl font-bold">Logout</span>

                  <p >Are you sure to logout from this account?</p>

                  <div className="w-full flex justify-end items-center gap-4 ">
                    <Button variant='outlined' color='error' onClick={handleClose} >Cancel</Button>
                    <Button variant='contained' color='error'  onClick={handleLogout}>Logout</Button>
                  </div>
      

          </div>
        </Dialog>

          {/* Mobile Responsive Menu */}
          <ResponsiveMenu showMenu={showMenu} hasAssignedRooms={hasAssignedRooms}/>
      </nav>


  );
};

export default Navbar;
