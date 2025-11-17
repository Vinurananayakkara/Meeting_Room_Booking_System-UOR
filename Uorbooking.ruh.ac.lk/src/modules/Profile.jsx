import React, { useEffect, useState } from 'react'
import { Button, Typography } from "@mui/material";
import axios from "axios";
import defaults from '../assets/default.png';
import { logout } from '../hooks/Logout.js';
import { useNavigate } from 'react-router-dom';
import Dialog from "@mui/material/Dialog";

const Profile = () => {

    const [user, setUser] = useState(null);
    const [hotelBookings, setHotelBookings] = useState([]);
    const [meetingBookings, setMeetingBookings] = useState([]);
    const [editing, setEditing] = useState(null); // booking being edited
    const [editForm, setEditForm] = useState({ date: '', startTime: '', endTime: '' });
    const [statusFilter, setStatusFilter] = useState('all');
    const [logoutOpen, setLogoutOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const base = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
                const token = localStorage.getItem('access_token');
                const headers = token ? { Authorization: `Bearer ${token}` } : {};

                // Fetch current user profile
                const meRes = await axios.get(`${base}/auth/me`, { headers });
                setUser(meRes.data?.data || meRes.data);

                // Fetch my hotel reservations & meeting bookings
                const [hotelRes, meetingRes] = await Promise.all([
                    axios.get(`${base}/reservations/my-reservations`, { headers }),
                    axios.get(`${base}/meeting-rooms/my-bookings`, { headers })
                ]);
                setHotelBookings(hotelRes.data?.data || []);
                setMeetingBookings(meetingRes.data?.data || []);
            } catch (err) {
                console.error('Failed to load profile:', err);
            }
        };
        loadProfile();
    }, []);

    const base = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    // Derived counts per status across hotel + meeting bookings
    const countByStatus = (status) =>
        (hotelBookings || []).filter(b => b.status === status).length +
        (meetingBookings || []).filter(b => b.status === status).length;

    const totalAll = (hotelBookings?.length || 0) + (meetingBookings?.length || 0);
    const totalPending = countByStatus('pending');
    const totalConfirmed = countByStatus('confirmed');
    const totalCancelled = countByStatus('cancelled');

    const openEdit = (b) => {
        setEditing(b);
        setEditForm({ date: b.date || '', startTime: b.startTime || '09:00', endTime: b.endTime || '10:00' });
    };

    const saveEdit = async () => {
        if (!editing?._id) return;
        try {
            await axios.put(`${base}/meeting-rooms/bookings/${editing._id}`, editForm, { headers });
            const res = await axios.get(`${base}/meeting-rooms/my-bookings`, { headers });
            setMeetingBookings(res.data?.data || []);
            setEditing(null);
        } catch (err) {
            console.error('Update failed', err);
            alert(err.response?.data?.message || 'Update failed');
        }
    };

    const deleteBooking = async (id) => {
        if (!id) return;
        if (!window.confirm('Delete this meeting room booking?')) return;
        try {
            await axios.delete(`${base}/meeting-rooms/bookings/${id}`, { headers });
            setMeetingBookings(prev => prev.filter(b => (b._id || b.id) !== id));
        } catch (err) {
            console.error('Delete failed', err);
            alert(err.response?.data?.message || 'Delete failed');
        }
    };

    const handleLogout = () => {
        logout();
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

    return (
        <div className="p-4 flex gap-5 justify-center">

            {/*Profile Section*/}
            <div className="w-96 h-[calc(100vh-110px)] bg-white shadow-2xl border-2 rounded-xl p-4">
                <div className="flex flex-col justify-center items-center">
                    <div className="size-64 bg-black rounded-full overflow-hidden">
                        {user?.avatar ? <img src={user.avatar} alt='photo' /> : <img src={defaults} alt='photo' />}
                    </div>
                </div>

                <div className="mt-4 ml-4">
                    <Typography sx={{ fontWeight: 'bold' }}>Profile Details</Typography>
                    <div className="mt-3">
                        <div className="flex gap-3">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5"
                                stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round"
                                    d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                            </svg>

                            Name : {user ? `${user.firstName || user.firstname || ''} ${user.lastName || user.lastname || ''}`.trim() || 'Not Defined' : 'Not Defined'}
                        </div>
                        <div className="flex gap-3 mt-2">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5"
                                stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round"
                                    d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
                            </svg>
                            Phone : {user?.phone || 'Not Defined'}
                        </div>
                        <div className="flex mt-2 gap-3">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5"
                                stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round"
                                    d="M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Zm0 0c0 1.657 1.007 3 2.25 3S21 13.657 21 12a9 9 0 1 0-2.636 6.364M16.5 12V8.25" />
                            </svg>

                            Email : {user?.email || user?.username || 'Not Defined'}
                        </div>

                        <div className="flex mt-2 gap-3">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5"
                                stroke="currentColor" className="size-6">
                                <path strokeLinecap="round" strokeLinejoin="round"
                                    d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
                            </svg>
                            Status : {user?.role ? user.role.toUpperCase() : 'Not Defined'}
                        </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                        <Button variant="outlined">Edit</Button>
                        <Button variant="outlined" color="error" onClick={handleLogoutClick}>Logout</Button>
                    </div>
                </div>
            </div>
            {/*Profile Section End*/}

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

            {/*Details Start*/}
            <div className="w-2/3 h-[calc(100vh-110px)] bg-white shadow-2xl border-2 rounded-xl p-4">

                <div className="mt-4">
                    {/* Summary cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div onClick={() => setStatusFilter('all')} className={`cursor-pointer p-4 rounded-lg border ${statusFilter==='all'?'border-blue-500 bg-blue-50':'border-gray-200 bg-gray-50'}`}>
                            <div className="text-xs text-gray-500">All bookings</div>
                            <div className="text-2xl font-bold">{totalAll}</div>
                        </div>
                        <div onClick={() => setStatusFilter('pending')} className={`cursor-pointer p-4 rounded-lg border ${statusFilter==='pending'?'border-yellow-500 bg-yellow-50':'border-gray-200 bg-gray-50'}`}>
                            <div className="text-xs text-gray-500">Pending</div>
                            <div className="text-2xl font-bold">{totalPending}</div>
                        </div>
                        <div onClick={() => setStatusFilter('confirmed')} className={`cursor-pointer p-4 rounded-lg border ${statusFilter==='confirmed'?'border-green-500 bg-green-50':'border-gray-200 bg-gray-50'}`}>
                            <div className="text-xs text-gray-500">Confirmed</div>
                            <div className="text-2xl font-bold">{totalConfirmed}</div>
                        </div>
                        <div onClick={() => setStatusFilter('cancelled')} className={`cursor-pointer p-4 rounded-lg border ${statusFilter==='cancelled'?'border-red-500 bg-red-50':'border-gray-200 bg-gray-50'}`}>
                            <div className="text-xs text-gray-500">Cancelled</div>
                            <div className="text-2xl font-bold">{totalCancelled}</div>
                        </div>
                    </div>

                    <Typography sx={{ fontWeight: 'bold' }}>Hotel Reservations</Typography>
                    <div className="overflow-x-auto mt-4">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th></th>
                                    <th>Hotel</th>
                                    <th>Room</th>
                                    <th>Check-in</th>
                                    <th>Check-out</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {hotelBookings.filter(b => statusFilter==='all' || b.status === statusFilter).length > 0 ? (
                                    hotelBookings.filter(b => statusFilter==='all' || b.status === statusFilter).map((b, i) => (
                                        <tr key={b._id || i}>
                                            <th><input type="checkbox" className="checkbox" /></th>
                                            <td>{b.hotel?.name || '-'}</td>
                                            <td>{b.room?.name || b.room?.roomType || '-'}</td>
                                            <td>{b.checkInDate ? new Date(b.checkInDate).toLocaleDateString() : '-'}</td>
                                            <td>{b.checkOutDate ? new Date(b.checkOutDate).toLocaleDateString() : '-'}</td>
                                            <td>
                                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                                b.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                b.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                b.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                                              }`}>{b.status}</span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="6">No Data Found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="mt-8">
                    <Typography sx={{ fontWeight: 'bold' }}>Meeting Room Bookings</Typography>
                    <div className="overflow-x-auto mt-4">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th></th>
                                    <th>Room</th>
                                    <th>Date</th>
                                    <th>Start</th>
                                    <th>End</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {meetingBookings.filter(b => statusFilter==='all' || b.status === statusFilter).length > 0 ? (
                                    meetingBookings.filter(b => statusFilter==='all' || b.status === statusFilter).map((b, i) => (
                                        <tr key={b._id || i}>
                                            <th><input type="checkbox" className="checkbox" /></th>
                                            <td>{b.room?.name || '-'}</td>
                                            <td>{b.date || '-'}</td>
                                            <td>{b.startTime || '-'}</td>
                                            <td>{b.endTime || '-'}</td>
                                            <td>
                                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                                b.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                b.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                b.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                                              }`}>{b.status}</span>
                                            </td>
                                            <td className="flex gap-2">
                                                <button onClick={() => openEdit(b)} className="px-3 py-1 rounded bg-blue-600 text-white">Edit</button>
                                                <button onClick={() => deleteBooking(b._id)} className="px-3 py-1 rounded bg-red-600 text-white">Delete</button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="7">No Data Found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {editing && (
                  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                      <h3 className="text-xl font-bold mb-4">Reschedule Booking</h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium mb-1">Date</label>
                          <input type="date" value={editForm.date} onChange={e => setEditForm(f => ({...f, date: e.target.value}))} className="w-full p-2 border rounded" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium mb-1">Start</label>
                            <input type="time" value={editForm.startTime} onChange={e => setEditForm(f => ({...f, startTime: e.target.value}))} className="w-full p-2 border rounded" />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">End</label>
                            <input type="time" value={editForm.endTime} onChange={e => setEditForm(f => ({...f, endTime: e.target.value}))} className="w-full p-2 border rounded" />
                          </div>
                        </div>
                      </div>
                      <div className="mt-6 flex justify-end gap-2">
                        <button onClick={() => setEditing(null)} className="px-4 py-2 rounded border">Cancel</button>
                        <button onClick={saveEdit} className="px-4 py-2 rounded bg-blue-600 text-white">Save</button>
                      </div>
                    </div>
                  </div>
                )}

            </div>
            {/*Details End*/}


        </div>
    )
}
export default Profile
