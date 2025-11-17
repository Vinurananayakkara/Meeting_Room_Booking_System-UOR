import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api'
import toast from "react-hot-toast";
import { FaEnvelope, FaLock, FaTimes, FaUser, FaPhone } from 'react-icons/fa';
import DarkVeil from '../DarkVeil/DarkVeil';
import '../LogIn/LogIn.css';

function Register() {
  const [values, setValues] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    phone: ''
  });

  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => {
      return { ...prev, [name]: value };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Prepare user data matching the backend's expected format
      const userData = {
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username,
        email: values.email,
        password: values.password,
        phone: values.phone || ''
      };
      
      console.log('Sending registration data:', userData);
      
      const response = await api.post('/auth/register', userData);
      
      console.log('Registration response:', response.data);
      
      if (response.data && response.data.success) {
        toast.success('Successfully registered! Please log in.');
        navigate('/login');
      } else {
        const errorMsg = response.data?.message || 'Registration failed. Please try again.';
        toast.error(errorMsg);
        console.error('Registration failed:', errorMsg);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed. Please try again.';
      toast.error(errorMessage);
      console.error('Registration error:', {
        message: error.message,
        response: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          data: error.config?.data
        }
      });
    }
  };

  return (
    <div className="login-container">
      {/* DarkVeil Background */}
      <div className="darkveil-background">
        <DarkVeil />
      </div>

      {/* Glassmorphism Register Modal */}
      <div className="login-modal-wrapper">
        <form onSubmit={handleSubmit} className="login-modal register-modal">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="close-btn"
            aria-label="Close"
          >
            <FaTimes />
          </button>
          
          <h1 className="login-title">Register</h1>
          
          <div className="input-group">
            <label className="input-label">First Name</label>
            <div className="input-wrapper">
              <FaUser className="input-icon" />
              <input
                type="text"
                name="firstName"
                value={values.firstName}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter your first name"
                required
              />
            </div>
            {errors.firstname && <span className="error-text">{errors.firstname}</span>}
          </div>

          <div className="input-group">
            <label className="input-label">Last Name</label>
            <div className="input-wrapper">
              <FaUser className="input-icon" />
              <input
                type="text"
                name="lastName"
                value={values.lastName}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter your last name"
                required
              />
            </div>
            {errors.lastname && <span className="error-text">{errors.lastname}</span>}
          </div>

          <div className="input-group">
            <label className="input-label">Username</label>
            <div className="input-wrapper">
              <FaUser className="input-icon" />
              <input
                type="text"
                name="username"
                value={values.username}
                onChange={handleChange}
                className="input-field"
                placeholder="Choose a username"
                required
              />
            </div>
            {errors.username && <span className="error-text">{errors.username}</span>}
          </div>

          <div className="input-group">
            <label className="input-label">Email</label>
            <div className="input-wrapper">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                name="email"
                value={values.email}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter your email"
                required
              />
            </div>
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="input-group">
            <label className="input-label">Phone Number</label>
            <div className="input-wrapper">
              <FaPhone className="input-icon" />
              <input
                type="tel"
                name="phone"
                value={values.phone}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter your phone number"
              />
            </div>
            {errors.phone && <span className="error-text">{errors.phone}</span>}
          </div>

          <div className="input-group">
            <label className="input-label">Password</label>
            <div className="input-wrapper">
              <FaLock className="input-icon" />
              <input
                type="password"
                name="password"
                value={values.password}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter your password"
                required
              />
            </div>
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          <div className="login-options">
            <label className="checkbox-label">
              <input type="checkbox" className="checkbox-input" required />
              <span>I agree to the terms and conditions</span>
            </label>
          </div>

          <button type="submit" className="login-submit-btn">
            Register
          </button>

          <div className="register-link">
            <span>Already a member? </span>
            <Link to="/login" className="register-link-text">Log In</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;
