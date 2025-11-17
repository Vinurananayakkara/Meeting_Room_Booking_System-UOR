import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { UserContext } from '../../App';
import toast from "react-hot-toast";
import { FaEnvelope, FaLock, FaTimes } from 'react-icons/fa';
import DarkVeil from '../DarkVeil/DarkVeil';
import './LogIn.css';


const LogIn = () => {
  const [values, setValues] = useState({
    username: '',
    password: '',
  });

  const navigate = useNavigate();
  const {user,setUser} = useContext(UserContext);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrors({});

    api.post('/auth/login', { email: values.username, password: values.password })
      .then(result => {
        if (result.data.success) {
          const { user, token } = result.data.data;
          localStorage.setItem("access_token", token);
          localStorage.setItem("auth_user", JSON.stringify(user));
          setUser(JSON.stringify(user));
          
          // Redirect based on user role
          if (user.role === 'admin' || user.role === 'super_admin') {
            navigate('/admin/dashboard');
            toast.success(`Welcome Admin ${user.firstName}!`);
          } else {
            navigate('/');
            toast.success(`Welcome Back ${user.firstName}!`);
          }
          
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        } else {
          toast.error(result.data.message || 'Login failed');
        }
      })
      .catch(error => {
        console.error('Login error:', error);
        let errorMessage = 'Login failed. Please try again.';
        
        if (error.response) {
          // Server responded with error
          errorMessage = error.response.data?.message || error.response.statusText || 'Invalid email or password';
        } else if (error.request) {
          // Request made but no response (network/SSL issue)
          errorMessage = 'Unable to connect to server. Please check your connection or contact support.';
        } else {
          // Error setting up request
          errorMessage = error.message || 'An unexpected error occurred';
        }
        
        toast.error(errorMessage);
        setErrors({ ...errors, apiError: errorMessage });
      });
  };

  return (
    <div className="login-container">
      {/* DarkVeil Background */}
      <div className="darkveil-background">
        <DarkVeil />
      </div>

      {/* Glassmorphism Login Modal */}
      <div className="login-modal-wrapper">
        <form onSubmit={handleSubmit} className="login-modal">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="close-btn"
            aria-label="Close"
          >
            <FaTimes />
          </button>
          
          <h1 className="login-title">Login</h1>
          
          <div className="input-group">
            <label className="input-label">Email</label>
            <div className="input-wrapper">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                name="username"
                value={values.username}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter your email"
                required
              />
            </div>
            {errors.username && <span className="error-text">{errors.username}</span>}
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
              <input type="checkbox" className="checkbox-input" defaultChecked />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
          </div>

          <button type="submit" className="login-submit-btn">
            Login
          </button>

          <div className="register-link">
            <span>Don't have an account? </span>
            <Link to="/register" className="register-link-text">Register</Link>
          </div>

          {errors.apiError && <p className="error-text api-error">{errors.apiError}</p>}
        </form>
      </div>
    </div>
  );
}

export default LogIn;
