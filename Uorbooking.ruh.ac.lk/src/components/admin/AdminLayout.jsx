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

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdmin = () => {
      try {
        console.log('Checking admin status...');
        const userData = JSON.parse(localStorage.getItem('auth_user') || '{}');
        console.log('User data from localStorage:', userData);
        setUser(userData);
        
        const isAdminUser = userData && userData.role && ['admin', 'super_admin'].includes(userData.role.toLowerCase());
        console.log('Is admin user:', isAdminUser);
        setLoading(false);
        
        if (!isAdminUser) {
          console.log('User is not an admin, redirecting...');
          toast.error('Access denied. Admin privileges required.');
          navigate('/');
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
        toast.error('An error occurred while checking permissions');
        navigate('/login');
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
      roles: ['super_admin']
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
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking admin privileges...</p>
        </div>
      </div>
    );
  }

  console.log('Rendering AdminLayout with user:', user);
  console.log('isSidebarOpen:', isSidebarOpen);

  // Redirect to login if not authenticated
  if (!user || !user.role) {
    console.log('No user or role found, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  const isActive = (path) => {
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex h-screen admin-bg-strong bg-dots">
      {/* Sidebar */}
      <div 
        className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out z-40 w-64 glass-card`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between h-16 px-4 bg-gradient-to-r from-brightBlue to-tealBlue text-white shadow-sm">
          <h1 className="text-xl font-semibold tracking-wide">Admin Panel</h1>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden p-2 rounded-md hover:bg-white/10"
          >
            <FaTimes />
          </button>
        </div>
        
        {/* User Info */}
        <div className="px-4 py-3 border-b border-white/60">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-full bg-white icon-ring-primary flex items-center justify-center mr-3">
              <FaUserCog className="text-brightBlue text-xl" />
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
            if (!item.roles.includes(user?.role?.toLowerCase())) return null;
            
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center px-4 py-3 text-sm font-medium rounded-r-full mx-2 ${
                  location.pathname === item.path 
                    ? 'bg-brightBlue/10 text-brightBlue border-r-4 border-brightBlue' 
                    : 'text-gray-700 hover:bg-black/5'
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
            className="w-full flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:bg-black/5 text-left mt-2 rounded-r-full mx-2"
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
        <header className="glass-card z-10 sticky top-0">
          <div className="admin-container flex items-center justify-between px-6 py-3">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsSidebarOpen(!isSidebarOpen);
              }}
              className="p-2 rounded-md text-gray-600 hover:bg-black/5"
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
        <main className="flex-1 overflow-y-auto">
          <div className="admin-container p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
