import React, {useEffect, useState} from 'react'
import {Link} from "react-router-dom";
import toast from "react-hot-toast";
import UserForm from "./UserForm.jsx";
import UserUpdateForm from "./UserUpdateForm.jsx";
import api from '../../utils/api';
import { PLACEHOLDERS } from '../../utils/placeholders';

import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';

const User = () => {

    const [users, setUsers] = useState([]);
    const [isUpdate,setUpdate] = useState(false);

    const [usernames, setUsername] = useState({});

    const handleFormStatus = () =>{
        setUpdate(!isUpdate);
    }

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await api.get('/users');
                const usersData = res.data?.data || res.data || [];
                setUsers(Array.isArray(usersData) ? usersData : []);
            } catch (err) {
                console.error('Error fetching users:', err);
                toast.error(err.response?.data?.message || 'Failed to load users');
                setUsers([]);
            }
        };
        fetchUsers();
    }, []);

   
    const handleDelete = (userId) => {
        const confirm = window.confirm("Are you sure you want to delete?")
        if (confirm) {
            api.delete(`/users/${userId}`)
                .then(() => {
                    setUsers(users.filter(user => user._id !== userId));
                    toast.success("User Successfully Deleted!");
                })
                .catch(err => {
                    console.error(err);
                    toast.error(err.response?.data?.message || err.message || 'Failed to delete user');
                })
        }
    }

    const handleResetPassword = (userId, userName) => {
        const newPassword = window.prompt(`Enter new password for ${userName}:`);
        if (!newPassword) {
            return;
        }
        
        if (newPassword.length < 6) {
            toast.error('Password must be at least 6 characters long');
            return;
        }

        const confirm = window.confirm(`Are you sure you want to reset password for ${userName}?`);
        if (confirm) {
            api.put(`/users/${userId}/reset-password`, { newPassword })
                .then(() => {
                    toast.success("Password reset successfully!");
                })
                .catch(err => {
                    console.error(err);
                    toast.error(err.response?.data?.message || err.message || 'Failed to reset password');
                })
        }
    }

    const handleUserAdd = (newUserData) => {
        // Refresh users list from API to get the complete user data
        const fetchUsers = async () => {
            try {
                const res = await api.get('/users');
                const usersData = res.data?.data || res.data || [];
                setUsers(Array.isArray(usersData) ? usersData : []);
            } catch (err) {
                console.error('Error fetching users:', err);
                toast.error(err.response?.data?.message || 'Failed to load users');
            }
        };
        fetchUsers();
    }
    const handleUserUpdate = (updatedUserData) => {
        // Refresh users list from API to get the complete updated user data
        const fetchUsers = async () => {
            try {
                const res = await api.get('/users');
                const usersData = res.data?.data || res.data || [];
                setUsers(Array.isArray(usersData) ? usersData : []);
                setUpdate(false);
                toast.success('User updated successfully');
            } catch (err) {
                console.error('Error fetching users:', err);
                toast.error(err.response?.data?.message || 'Failed to load users');
            }
        };
        fetchUsers();
    }

    const columns = ['Profile', 'Full Name', 'Email', 'Phone', 'Role', 'User Status', 'Action']


    return (
        <div className="p-6">

            <div className="w-full h-[49rem] bg-white shadow-2xl  p-4">
                
                <div className="flex gap-10">
                    <span className="font-bold text-3xl">User Details Management</span>
                    {isUpdate ?
                        <button className="btn btn-sm bg-green-500 mt-1" onClick={handleFormStatus}><AddCircleOutlineOutlinedIcon/> <span>Add New User</span></button>
                        :
                        <></>
                    }

                </div>

                <div className="w-full h-[44rem] flex bg-white px-4 py-5 rounded-lg">

                    <div className="flex justify-center items-center w-1/3 ">
                       
                        {isUpdate ? <UserUpdateForm onUserUpdate={handleUserUpdate} user={usernames}/>  : <UserForm onUserAdd={handleUserAdd}/> }
                      
                    </div>

                    {/*Table*/}
                    <div className="shadow-xl w-2/3 h-[43rem] border-t-8 rounded-md overflow-y-auto scrollbar-thin scrollbar-webkit">
                    <div className=" w-full px-3 py-5 ">
                        <table className="table">
                            {/* head */}
                            <thead>
                            <tr>
                                <th>

                                </th>
                                {columns.map((data, i) => {
                                    return <th key={i}>{data}</th>
                                })}
                            </tr>
                            </thead>
                            <tbody>
                            {/* row 1 */}
                            {users.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-8 text-gray-500">
                                        No users found
                                    </td>
                                </tr>
                            ) : (
                            users.map((dta, index) => {
                        
                        
                                // let imgurl = dta['photo'];
                                

                                // if(typeof dta['photo'] === "object" && dta['photo']['data'].length > 0) {

                                //     const uintArray = new Uint8Array(dta['photo']['data']);
                                //     let binary = '';
                                //     for (let i = 0; i < uintArray.length; i++) {
                                //         binary += String.fromCharCode(uintArray[i]);
                                //     }
                                //     const imagedata = btoa(binary);
                                //     imgurl = imagedata;
                                // }

                                return <tr key={index}>
                                    <th>
                                        <label>
                                            <input type="checkbox" className="checkbox"/>
                                        </label>
                                    </th>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="avatar">
                                                <div className="mask mask-squircle h-12 w-12">
                                                    {dta['avatar'] || dta['photo'] ? (
                                                        <img
                                                            src={
                                                                (dta['avatar'] || dta['photo']).startsWith('http') 
                                                                    ? (dta['avatar'] || dta['photo'])
                                                                    : (dta['avatar'] || dta['photo']).startsWith('data:image')
                                                                    ? (dta['avatar'] || dta['photo'])
                                                                    : `data:image/jpeg;base64,${dta['avatar'] || dta['photo']}`
                                                            }
                                                            alt="Avatar"
                                                            onError={(e) => {
                                                                e.target.src = PLACEHOLDERS.AVATAR();
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full bg-gray-300 flex items-center justify-center text-gray-600 font-semibold">
                                                            {(dta['firstName'] || dta['firstname'] || dta['username'] || dta['email'] || 'U')[0].toUpperCase()}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    <td>{(dta['firstName'] || dta['firstname'] || '') + " " + (dta['lastName'] || dta['lastname'] || '')}</td>
                                    <td>{dta['email'] || 'N/A'}</td>
                                    <td>{dta['phone'] || 'N/A'}</td>
                                    <td>
                                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                            dta['role'] === 'super_admin'
                                                ? 'bg-red-100 text-red-800'
                                                : (dta['role'] === 'admin' || dta['role']?.name === 'admin' || dta['isAdmin']) 
                                                ? 'bg-purple-100 text-purple-800' 
                                                : 'bg-gray-100 text-gray-800'
                                        }`}>
                                            {typeof dta['role'] === 'string' ? dta['role'].toUpperCase() : (dta['role']?.name || 'user').toUpperCase()}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                            (dta['isActive'] !== false && dta['userstatus']?.name !== 'inactive') 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {dta['isActive'] !== false ? 'Active' : (dta['userstatus']?.name || 'Inactive')}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="flex gap-2">
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                                                 strokeWidth={1.5} stroke="currentColor"
                                                 className="size-6 text-blue-600 cursor-pointer hover:text-blue-800"
                                                 onClick={() => {
                                                     setUsername(dta);
                                                     handleFormStatus();
                                                 }}
                                                 title="Edit User"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round"
                                                      d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"/>
                                            </svg>
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                                                 strokeWidth={1.5} stroke="currentColor"
                                                 className="size-6 text-green-600 cursor-pointer hover:text-green-800"
                                                 onClick={() => handleResetPassword(dta['_id'], dta['username'] || dta['email'] || 'User')}
                                                 title="Reset Password"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round"
                                                      d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818l11.543-11.543c.321-.321.74-.527 1.193-.527.453 0 .872.206 1.193.527L21.75 8.25a6 6 0 01-3 10.5v-6a3 3 0 00-3-3H15.75z" />
                                            </svg>
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                                                 strokeWidth={1.5} stroke="currentColor"
                                                 className="size-6 text-red-500 cursor-pointer hover:text-red-800"
                                                 onClick={() => handleDelete(dta['_id'])}
                                                 title="Delete User"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round"
                                                      d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/>
                                            </svg>
                                        </div>
                                    </td>

                                </tr>
                            }))}
                            </tbody>
                        </table>
                    </div>
                    </div>
                    {/*Table End*/}

                </div>
            </div>

        </div>
    )
}
export default User
