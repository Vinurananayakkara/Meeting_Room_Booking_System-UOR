import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  FaHome, 
  FaUsers, 
  FaChartLine,
  FaCog,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaDoorOpen,
  FaPlusCircle,
  FaClipboardList,
  FaUserCog
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';

const NewAdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdmin = () => {
      const storedUser = JSON.parse(localStorage.getItem('auth_user') || '{}');
      const isAdminUser = storedUser?.role === 'admin' || storedUser?.role === 'super_admin';
      
      setUser(storedUser);
      setIsAdmin(isAdminUser);
      setLoading(false);
      
      if (!isAdminUser) {
        toast.error('Access denied. Admin privileges required.');
        navigate('/');
      }
    };

    checkAdmin();
  }, [navigate]);

  const menuItems = [
    { 
      name: 'Dashboard', 
      icon: <FaHome className="text-lg" />, 
      path: '/admin/dashboard',
      roles: ['admin', 'super_admin']
    },
    { 
      name: 'Meeting Rooms', 
      icon: <FaDoorOpen className="text-lg" />, 
      path: '/admin/meeting-rooms',
      roles: ['admin', 'super_admin']
    },
    { 
      name: 'Add Meeting Room', 
      icon: <FaPlusCircle className="text-lg" />, 
      path: '/admin/meeting-rooms/new',
      roles: ['admin', 'super_admin']
    },
    { 
      name: 'Bookings', 
      icon: <FaClipboardList className="text-lg" />, 
      path: '/admin/bookings',
      roles: ['admin', 'super_admin']
    },
    { 
      name: 'Users', 
      icon: <FaUsers className="text-lg" />, 
      path: '/admin/users',
      roles: ['admin', 'super_admin']
    },
    { 
      name: 'Settings', 
      icon: <FaCog className="text-lg" />, 
      path: '/admin/settings',
      roles: ['admin', 'super_admin']
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return null; // Already handled by the useEffect redirect
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div 
        className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out z-50 w-64 bg-white shadow-lg`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between h-16 px-4 bg-blue-600 text-white">
          <h1 className="text-xl font-semibold">Admin Panel</h1>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden p-2 rounded-md hover:bg-blue-700"
          >
            <FaTimes />
          </button>
        </div>
        
        {/* User Info */}
        <div className="px-4 py-3 border-b border-gray-200">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
              <FaUserCog className="text-blue-600 text-xl" />
            </div>
            <div>
              <p className="font-medium text-gray-900">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-gray-500">{user?.role?.toUpperCase()}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-2">
          {menuItems.map((item) => {
            // Check if user has permission to see this menu item
            const userRole = user?.role?.toLowerCase();
            if (!userRole || !item.roles.includes(userRole)) return null;
            
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center px-4 py-3 text-sm font-medium ${
                  location.pathname === item.path || location.pathname.startsWith(item.path + '/')
                    ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                onClick={() => setIsSidebarOpen(false)}
              >
                <span className="mr-3">{item.icon}</span>
                {item.name}
              </Link>
            );
          })}
          
          {/* Logout Button */}
          <button
            onClick={() => {
              localStorage.removeItem('access_token');
              localStorage.removeItem('auth_user');
              navigate('/login');
              toast.success('Successfully logged out');
            }}
            className="w-full flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 text-left mt-2"
          >
            <span className="mr-3"><FaSignOutAlt className="text-lg" /></span>
            Logout
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div 
        className={`flex-1 flex flex-col overflow-hidden ${isSidebarOpen ? 'ml-64' : 'md:ml-64'}`}
        onClick={() => isSidebarOpen && setIsSidebarOpen(false)}
      >
        {/* Top Navigation */}
        <header className="bg-white shadow-sm z-10">
          <div className="flex items-center justify-between px-6 py-3">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsSidebarOpen(!isSidebarOpen);
              }}
              className="p-2 rounded-md text-gray-600 hover:bg-gray-100"
            >
              <FaBars className="text-xl" />
            </button>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Welcome, <span className="font-medium">{user?.firstName}</span>
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default NewAdminLayout;
