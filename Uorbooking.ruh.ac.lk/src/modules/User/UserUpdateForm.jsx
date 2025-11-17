import React, {useEffect, useRef, useState} from 'react'
import toast from "react-hot-toast";
import CustomDialog from "../../components/UI/CustomDialog/CustomDialog.jsx";
import api from '../../utils/api';

const UserUpdateForm = ({onUserUpdate, user}) => {

    const formRef = useRef(null);

    const [userstatuses, setUserStatus] = useState([]);
    const [values, setValues] = useState({
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        password: '',
        phone: '',
        role: 'user',
        userstatus: 'active',
        _id: ''
    });
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogData, setDialogData] = useState({
        title: 'User Update',
    });

    const handleInputDataChange = (event) => {
        setValues({
            ...values,
            [event.target.name] : event.target.value
        });
    }


    //Call Confirm Dialog On Update
    const handleUpdate = (event) => {
        event.preventDefault();
        //Call Confirm Dialog
        setDialogOpen(true);
    }

      
    //Update Function
    const update = () => {
        // let imageToSend = image;  // Local variable to handle image
    
        // // If there's no image set but we have data in values.photo, create a Blob
        // if (!imageToSend && values.photo) {
        //     console.log(values.photo);
            
        //     const bufferData = new Uint8Array(values.photo);
        //     const blob = new Blob([bufferData], { type: 'application/octet-stream' });
        //     imageToSend = blob;  // Assign blob to the local image variable
        // }
    
        // Prepare user data matching the User model
        const userData = {
            firstName: values.firstName,
            lastName: values.lastName,
            username: values.username,
            email: values.email,
            phone: values.phone || 'N/A',
            role: values.role || user?.role || 'user',
            isActive: values.userstatus === 'active' || values.userstatus !== 'inactive'
        };

        // Only include password if it was changed
        if (values.password && values.password.length > 0) {
            userData.password = values.password;
        }

        // Send to the server
        api.put(`/users/${values._id}`, userData)
        .then(res => {
            toast.success("User Successfully Updated");
            const updatedUser = res.data?.data || { ...user, ...userData };
            onUserUpdate(updatedUser);
            clearForm();
        })
        .catch(err => {
            console.error(err);
            toast.error(err.response?.data?.message || err.message || 'Failed to update user');
        });
    };
    

    //Clear Form
    const clearForm = () => {
        formRef.current.reset();
        setValues({
            firstName: '',
            lastName: '',
            username: '',
            email: '',
            password: '',
            phone: '',
            role: 'user',
            userstatus: '',
            _id: ''
        });
    }

    useEffect(() => {

        if(user){
            // Map user data to form values
            setValues({
                _id: user._id || user.id,
                firstName: user.firstName || user.firstname || '',
                lastName: user.lastName || user.lastname || '',
                username: user.username || '',
                email: user.email || '',
                phone: user.phone || '',
                password: '', // Don't pre-fill password
                role: user.role || 'user',
                userstatus: user.isActive !== false ? 'active' : 'inactive'
            });
        }
        // Set default user statuses
        setUserStatus([
            { _id: 'active', name: 'Active' },
            { _id: 'inactive', name: 'Inactive' }
        ]);
        
    }, [user]);


    return (
        <div className="flex justify-center items-center">

            <div className="w-96">

                <div className="w-full">

                    <div className="w-full mt-5 px-3 py-5 shadow-xl border-t-8 rounded-md h-[43rem] overflow-y-auto scrollbar-thin scrollbar-webkit">
                        
                        <form ref={formRef}  >
                            <div className="flex flex-col justify-center items-center">

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">First Name *</span>
                                    </div>
                                    <input type="text" placeholder="First Name" name="firstName" required
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.firstName}
                                           onChange={handleInputDataChange}
                                    />
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">Last Name *</span>
                                    </div>
                                    <input type="text" placeholder="Last Name" name="lastName" required
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.lastName}
                                           onChange={handleInputDataChange} />
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">Username *</span>
                                    </div>
                                    <input type="text" placeholder="Username" name="username" required
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.username}
                                           onChange={handleInputDataChange}
                                    />
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">Email *</span>
                                    </div>
                                    <input type="email" placeholder="Email" name="email" required
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.email}
                                           onChange={handleInputDataChange}
                                    />
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">Phone *</span>
                                    </div>
                                    <input type="tel" placeholder="Phone Number" name="phone" required
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.phone}
                                           onChange={handleInputDataChange}
                                    />
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">Password</span>
                                        <span className="label-text-alt text-gray-500">(Leave blank to keep current)</span>
                                    </div>
                                    <input type="password" placeholder="New Password (optional)" name="password"
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.password}
                                           onChange={handleInputDataChange}
                                           minLength={6}
                                    />
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">Role</span>
                                    </div>
                                    <select className="select select-bordered" name="role"
                                            value={values.role}
                                            onChange={handleInputDataChange}
                                    >
                                        <option value="user">User</option>
                                        <option value="admin">Admin</option>
                                        <option value="super_admin">Super Admin</option>
                                    </select>
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">UserStatus</span>
                                    </div>
                                    <select className="select select-bordered" name="userstatus" required
                                            value={values.userstatus}
                                            onChange={handleInputDataChange}
                                    >
                                        <option disabled selected value="">Select UserStatus</option>
                                        {userstatuses.map((data, i) => {
                                            return <option key={i} value={data['_id']}>{data['name']}</option>
                                        })}


                                    </select>
                                </label>

                                <div className="flex gap-2 w-full mt-5 justify-center items-center">
                                    <button className="btn w-1/2 bg-warning" type="button" onClick={handleUpdate}>Update</button>
                                    <button className="btn w-1/2 bg-black text-white" type="button"
                                            onClick={clearForm}>Clear
                                    </button>
                                </div>

                            </div>
                        </form>
                    </div>

                </div>
            </div>
            <CustomDialog
                open={dialogOpen} title={dialogData.title}
                onConfirm={(isConfirmed) => {
                    if (isConfirmed) {
                        update();
                        setDialogOpen(false);
                    } else {
                        setDialogOpen(false);
                    }
                }}
                onClose={() => setDialogOpen(false)}
            />
        </div>
    )
}
export default UserUpdateForm
