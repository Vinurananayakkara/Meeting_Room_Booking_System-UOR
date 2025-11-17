import React, {useEffect, useRef, useState} from 'react'
import {Link} from "react-router-dom";
import toast from "react-hot-toast";
import api from '../../utils/api';

const UserForm = ({onUserAdd}) => {

    const [userstatuses, setUserStatus] = useState([]);
    const [values, setValues] = useState({
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        password: '',
        phone: '',
        role: 'user',
        userstatus: 'active'
    });
    const formRef = useRef(null);


    const handleInputDataChange = (event) => {
        setValues({
            ...values,
            [event.target.name] : event.target.value
        });
    }


    const handleSubmit = (event) => {
        event.preventDefault();

        // Prepare user data matching the User model
        const userData = {
            firstName: values.firstName,
            lastName: values.lastName,
            username: values.username,
            email: values.email,
            password: values.password,
            phone: values.phone || 'N/A',
            role: values.role || 'user',
            isActive: values.userstatus === 'active' || values.userstatus !== 'inactive'
        };

        api.post('/users', userData)
        .then(res => {
            toast.success("User Successfully Saved");
            clearForm();
            onUserAdd(res.data?.data || userData);
        })
        .catch(err => {
            console.error(err);
            toast.error(err.response?.data?.message || err.message || 'Failed to save user');
        });
    }

    //Clear Form
    const clearForm = () => { 
        formRef.current.reset();
    }

    useEffect(() => {
        // Set default user statuses
        setUserStatus([
            { _id: 'active', name: 'Active' },
            { _id: 'inactive', name: 'Inactive' }
        ]);
    }, []);



    return (
        <div className="flex justify-center items-center">

            <div className="w-96">

                <div className="w-full ">
                {/*    <div className="flex gap-10">*/}
                {/*        <span className="font-bold text-3xl">Users</span>*/}
                {/*        <Link to="../user">*/}
                {/*            <button className="btn btn-sm bg-green-500 mt-1">View All Users</button>*/}
                {/*        </Link>*/}
                {/*    </div>*/}

                    <div className="w-full mt-5 px-3 py-5 shadow-xl border-t-8 rounded-md h-[43rem] overflow-y-auto scrollbar-thin scrollbar-webkit">
                        <form  ref={formRef}>

                            <div className="flex flex-col justify-center items-center">

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">First Name *</span>
                                    </div>
                                    <input type="text" placeholder="First Name" name="firstName"
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.firstName}
                                           onChange={handleInputDataChange}
                                           required
                                    />
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">Last Name *</span>
                                    </div>
                                    <input type="text" placeholder="Last Name" name="lastName"
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.lastName}
                                           onChange={handleInputDataChange}
                                           required
                                    />
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">Username *</span>
                                    </div>
                                    <input type="text" placeholder="Username" name="username"
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.username}
                                           onChange={handleInputDataChange}
                                           required
                                    />
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">Email *</span>
                                    </div>
                                    <input type="email" placeholder="Email" name="email"
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.email}
                                           onChange={handleInputDataChange}
                                           required
                                    />
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">Phone *</span>
                                    </div>
                                    <input type="tel" placeholder="Phone Number" name="phone"
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.phone}
                                           onChange={handleInputDataChange}
                                           required
                                    />
                                </label>

                                <label className="form-control w-full max-w-xs">
                                    <div className="label">
                                        <span className="font-bold">Password *</span>
                                    </div>
                                    <input type="password" placeholder="Password" name="password"
                                           className="input input-bordered w-full max-w-xs"
                                           value={values.password}
                                           onChange={handleInputDataChange}
                                           required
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
                                    <select className="select select-bordered" name="userstatus"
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
                                    <button className="btn w-1/2 bg-green-500" type="button" onClick={handleSubmit}>Add</button>
                                    <button className="btn w-1/2 bg-black text-white" type="button"
                                            onClick={clearForm}>Clear
                                    </button>
                                </div>

                            </div>
                        </form>
                    </div>

                </div>
            </div>

        </div>
    )
}
export default UserForm
