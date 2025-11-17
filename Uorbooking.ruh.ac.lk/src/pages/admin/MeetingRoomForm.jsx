import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../../utils/api';

const MeetingRoomForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  
  const [formData, setFormData] = useState({
    name: '',
    capacity: 1,
    description: '',
    pricePerHour: 0,
    hasProjector: false,
    hasWhiteboard: false,
    hasVideoConference: false,
    hasAirConditioning: true,
    status: 'available',
    image: null,
    maintenanceStartDate: '',
    maintenanceEndDate: '',
    assignedTo: ''
  });
  
  const [previewImage, setPreviewImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [newUserData, setNewUserData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    phone: ''
  });
  const [creatingUser, setCreatingUser] = useState(false);
  const assignedToSelectRef = useRef(null);
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      // Create FormData to handle file upload
      const formDataToSend = new FormData();
      
      // Add all room data to FormData
      // Note: FormData converts everything to strings, so we need to ensure proper formatting
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description || '');
      formDataToSend.append('capacity', String(Number(formData.capacity)));
      formDataToSend.append('hasProjector', String(formData.hasProjector));
      formDataToSend.append('hasWhiteboard', String(formData.hasWhiteboard));
      formDataToSend.append('hasVideoConference', String(formData.hasVideoConference));
      formDataToSend.append('hasAirConditioning', String(formData.hasAirConditioning));
      formDataToSend.append('pricePerHour', String(Number(formData.pricePerHour) || 0));
      formDataToSend.append('status', formData.status || 'available');
      
      // Add assignedTo user if selected
      if (formData.assignedTo) {
        formDataToSend.append('assignedTo', formData.assignedTo);
      }

      if (formData.maintenanceStartDate && formData.maintenanceEndDate) {
        formDataToSend.append('maintenancePeriods', JSON.stringify([{
          startDate: formData.maintenanceStartDate,
          endDate: formData.maintenanceEndDate,
          note: 'Scheduled maintenance'
        }]));
      }

      // Add image file if a new image is selected
      if (formData.image && formData.image instanceof File) {
        formDataToSend.append('image', formData.image);
      } else if (previewImage && !formData.image && isEditMode) {
        // For edit mode, if there's an existing image but no new file, send the URL
        formDataToSend.append('imageUrl', previewImage);
      }

      if (isEditMode) {
        await api.put(`/meeting-rooms/${id}`, formDataToSend, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        await api.post('/meeting-rooms', formDataToSend, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      }

      toast.success(`Meeting room ${isEditMode ? 'updated' : 'created'} successfully`);
      
      // Navigate based on the current route
      const currentPath = window.location.pathname;
      if (currentPath.includes('/my-meeting-rooms')) {
        navigate('/my-meeting-rooms');
      } else {
        navigate('/admin/meeting-rooms');
      }
      
    } catch (error) {
      console.error('Error saving room:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to save room');
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => {
      const next = { ...prev, [name]: type === 'checkbox' ? checked : value };
      // If status switches away from maintenance, clear maintenance dates
      if (name === 'status' && value !== 'maintenance') {
        next.maintenanceStartDate = '';
        next.maintenanceEndDate = '';
      }
      return next;
    });
  };
  
  // Handle image file selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        e.target.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB');
        e.target.value = '';
        return;
      }
      setFormData(prev => ({ ...prev, image: file }));
      try {
        const objectUrl = URL.createObjectURL(file);
        setPreviewImage(objectUrl);
      } catch {
        const reader = new FileReader();
        reader.onloadend = () => setPreviewImage(reader.result || '');
        reader.readAsDataURL(file);
      }
    } else {
      setPreviewImage('');
      setFormData(prev => ({ ...prev, image: null }));
    }
  };

  // Fetch users for dropdown
  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      const usersData = response.data?.data || response.data || [];
      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (error) {
      console.error('Error fetching users:', error);
      // Don't show error toast, just log it
    }
  };

  useEffect(() => {
    fetchUsers();
    
    // Check if user is admin
    try {
      const loggedUser = JSON.parse(localStorage.getItem('auth_user') || '{}');
      const userRole = loggedUser?.role?.toLowerCase() || loggedUser?.role || '';
      setIsAdmin(userRole === 'admin' || userRole === 'super_admin');
    } catch (error) {
      setIsAdmin(false);
    }
  }, []);

  // Handle create user
  const handleCreateUser = async (e) => {
    e.preventDefault();
    
    try {
      setCreatingUser(true);
      
      const userData = {
        firstName: newUserData.firstName,
        lastName: newUserData.lastName,
        username: newUserData.username,
        email: newUserData.email,
        password: newUserData.password,
        phone: newUserData.phone || 'N/A',
        role: 'user'
      };

      const response = await api.post('/users', userData);
      const createdUser = response.data?.data;
      
      if (createdUser && createdUser._id) {
        // Refresh users list
        await fetchUsers();
        
        // Assign the newly created user to the room
        setFormData(prev => ({ ...prev, assignedTo: createdUser._id }));
        
        // Close modal and reset form
        setShowCreateUserModal(false);
        setNewUserData({
          firstName: '',
          lastName: '',
          username: '',
          email: '',
          password: '',
          phone: ''
        });
        
        toast.success('User created successfully and assigned to this room!');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to create user');
    } finally {
      setCreatingUser(false);
    }
  };

  // Fetch room details when in edit mode
  useEffect(() => {
    if (isEditMode) {
      const fetchRoomDetails = async () => {
        try {
          setLoading(true);
          const response = await api.get(`/meeting-rooms/${id}`);
          const { data } = response.data;
          setFormData({
            name: data.name || '',
            description: data.description || '',
            capacity: data.capacity || 1,
            hasProjector: data.hasProjector || false,
            hasWhiteboard: data.hasWhiteboard || false,
            hasVideoConference: data.hasVideoConference || false,
            hasAirConditioning: data.hasAirConditioning !== false,
            pricePerHour: data.pricePerHour || 0,
            status: data.status || 'available',
            maintenanceStartDate: (data.maintenancePeriods && data.maintenancePeriods[0]?.startDate) ? String(data.maintenancePeriods[0].startDate).substring(0,10) : '',
            maintenanceEndDate: (data.maintenancePeriods && data.maintenancePeriods[0]?.endDate) ? String(data.maintenancePeriods[0].endDate).substring(0,10) : '',
            assignedTo: data.assignedTo ? String(data.assignedTo) : ''
          });
          
          if (data.imageUrl) {
            // Handle both relative and absolute URLs
            const imageUrl = data.imageUrl.startsWith('http') 
              ? data.imageUrl 
              : data.imageUrl.startsWith('/') 
                ? `${import.meta.env.VITE_API_URL || ''}${data.imageUrl}`
                : `${import.meta.env.VITE_API_URL || ''}/${data.imageUrl}`;
            setPreviewImage(imageUrl);
          }
          
        } catch (error) {
          console.error('Error fetching room details:', error);
          toast.error(error.message || 'Failed to load room details');
        } finally {
          setLoading(false);
        }
      };
      
      fetchRoomDetails();
    }
  }, [id, isEditMode]);

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">
        {isEditMode ? 'Edit Meeting Room' : 'Add New Meeting Room'}
      </h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Room Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
                disabled={loading}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                disabled={loading}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Capacity</label>
              <input
                type="number"
                name="capacity"
                min="1"
                value={formData.capacity}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
                disabled={loading}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Price Per Hour (LKR)</label>
              <input
                type="number"
                name="pricePerHour"
                min="0"
                step="0.01"
                value={formData.pricePerHour}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
                disabled={loading}
              />
            </div>
            
            {isAdmin && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Assign To User (Can Edit)</label>
                <select
                  ref={assignedToSelectRef}
                  name="assignedTo"
                  value={formData.assignedTo}
                  onChange={(e) => {
                    const selectedValue = e.target.value;
                    if (selectedValue === 'CREATE_USER') {
                      setShowCreateUserModal(true);
                      // Reset select to previous value
                      setTimeout(() => {
                        if (assignedToSelectRef.current) {
                          assignedToSelectRef.current.value = formData.assignedTo || '';
                        }
                      }, 0);
                    } else {
                      handleChange(e);
                    }
                  }}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  disabled={loading}
                >
                  <option value="">No assignment (Admin only)</option>
                  {users.filter(user => user.role !== 'admin').map((user) => (
                    <option key={user._id} value={user._id}>
                      {user.firstName} {user.lastName} ({user.email})
                    </option>
                  ))}
                  <option value="CREATE_USER" style={{ fontWeight: 'bold', color: '#2563eb' }}>
                    ➕ Create New User
                  </option>
                </select>
                <p className="mt-1 text-xs text-gray-500">Select a user who can edit this meeting room (besides admin) or create a new user</p>
              </div>
            )}
            {!isAdmin && isEditMode && formData.assignedTo && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Assigned To</label>
                <div className="mt-1 p-3 bg-gray-50 rounded-md border border-gray-200">
                  <p className="text-sm text-gray-700">
                    You are assigned to edit this room. Only admin can change the assignment.
                  </p>
                </div>
              </div>
            )}
          </div>
          
          {/* Right Column */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                disabled={loading}
              >
                <option value="available">Available</option>
                <option value="maintenance">Under Maintenance</option>
                <option value="booked">Booked</option>
              </select>
            </div>

          {formData.status === 'maintenance' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Maintenance Start Date</label>
                <input
                  type="date"
                  name="maintenanceStartDate"
                  value={formData.maintenanceStartDate}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Maintenance End Date</label>
                <input
                  type="date"
                  name="maintenanceEndDate"
                  value={formData.maintenanceEndDate}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  disabled={loading}
                />
              </div>
            </div>
          )}
            
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-gray-700">Amenities</legend>
              <div className="flex items-center">
                <input
                  id="hasProjector"
                  name="hasProjector"
                  type="checkbox"
                  checked={formData.hasProjector}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  disabled={loading}
                />
                <label htmlFor="hasProjector" className="ml-2 block text-sm text-gray-700">
                  Projector
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  id="hasWhiteboard"
                  name="hasWhiteboard"
                  type="checkbox"
                  checked={formData.hasWhiteboard}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  disabled={loading}
                />
                <label htmlFor="hasWhiteboard" className="ml-2 block text-sm text-gray-700">
                  Whiteboard
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  id="hasVideoConference"
                  name="hasVideoConference"
                  type="checkbox"
                  checked={formData.hasVideoConference}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  disabled={loading}
                />
                <label htmlFor="hasVideoConference" className="ml-2 block text-sm text-gray-700">
                  Video Conference
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  id="hasAirConditioning"
                  name="hasAirConditioning"
                  type="checkbox"
                  checked={formData.hasAirConditioning}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  disabled={loading}
                />
                <label htmlFor="hasAirConditioning" className="ml-2 block text-sm text-gray-700">
                  Air Conditioning
                </label>
              </div>
            </fieldset>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Room Image</label>
              <div className="mt-1">
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loading}
                />
                <p className="mt-1 text-xs text-gray-500">Accepted formats: any image type (Max 5MB)</p>
              </div>
              {previewImage && (
                <div className="mt-3">
                  <p className="text-xs text-gray-600 mb-2 font-medium">Image Preview:</p>
                  <div className="relative inline-block">
                    <img
                      src={previewImage}
                      alt="Room preview"
                      className="h-40 w-40 object-cover rounded-md border-2 border-gray-300 shadow-sm"
                      onError={(e) => {
                        console.error('Image preview error:', e);
                        e.target.style.display = 'none';
                        toast.error('Failed to load image preview');
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewImage('');
                        setFormData(prev => ({ ...prev, image: null }));
                        const fileInput = document.querySelector('input[name="image"]');
                        if (fileInput) fileInput.value = '';
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      title="Remove image"
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={() => {
              const currentPath = window.location.pathname;
              if (currentPath.includes('/my-meeting-rooms')) {
                navigate('/my-meeting-rooms');
              } else {
                navigate('/admin/meeting-rooms');
              }
            }}
            className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {isEditMode ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              isEditMode ? 'Update Room' : 'Create Room'
            )}
          </button>
        </div>
      </form>

      {/* Create User Modal */}
      {showCreateUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">Create New User</h2>
                <button
                  onClick={() => {
                    setShowCreateUserModal(false);
                    setNewUserData({
                      firstName: '',
                      lastName: '',
                      username: '',
                      email: '',
                      password: '',
                      phone: ''
                    });
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleCreateUser}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                    <input
                      type="text"
                      value={newUserData.firstName}
                      onChange={(e) => setNewUserData({ ...newUserData, firstName: e.target.value })}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                      disabled={creatingUser}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                    <input
                      type="text"
                      value={newUserData.lastName}
                      onChange={(e) => setNewUserData({ ...newUserData, lastName: e.target.value })}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                      disabled={creatingUser}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
                    <input
                      type="text"
                      value={newUserData.username}
                      onChange={(e) => setNewUserData({ ...newUserData, username: e.target.value })}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                      disabled={creatingUser}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input
                      type="email"
                      value={newUserData.email}
                      onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                      disabled={creatingUser}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                    <input
                      type="password"
                      value={newUserData.password}
                      onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                      minLength={6}
                      disabled={creatingUser}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                      type="tel"
                      value={newUserData.phone}
                      onChange={(e) => setNewUserData({ ...newUserData, phone: e.target.value })}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      disabled={creatingUser}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateUserModal(false);
                      setNewUserData({
                        firstName: '',
                        lastName: '',
                        username: '',
                        email: '',
                        password: '',
                        phone: ''
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    disabled={creatingUser}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={creatingUser}
                  >
                    {creatingUser ? 'Creating...' : 'Create User'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MeetingRoomForm;
