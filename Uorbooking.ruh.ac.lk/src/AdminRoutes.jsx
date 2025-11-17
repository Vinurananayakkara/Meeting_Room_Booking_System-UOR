import React, {useEffect, useState} from 'react';
import {Navigate, useNavigate} from "react-router-dom";
import toast from "react-hot-toast";

const AdminRoutes = ({ children }) => {
    const navigate = useNavigate();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    
    // Get user data safely
    const getLoggedUser = () => {
        try {
            const user = localStorage.getItem("auth_user");
            return user ? JSON.parse(user) : null;
        } catch (error) {
            console.error("Error parsing user data:", error);
            return null;
        }
    };

    useEffect(() => {
        const checkAuth = () => {
            const loggedUser = getLoggedUser();
            const token = localStorage.getItem("access_token");

            if (!token || !loggedUser) {
                setIsAuthenticated(false);
                setIsAdmin(false);
                toast.error("Please login to continue");
                navigate('/login');
                return false;
            }

            const userIsAdmin = ["admin", "super_admin"].includes(loggedUser.role?.toLowerCase());
            setIsAuthenticated(!!token);
            setIsAdmin(userIsAdmin);
            
            if (!userIsAdmin) {
                toast.error("You don't have permission to access this page");
                navigate('/');
                return false;
            }
            
            return true;
        };

        const authCheck = checkAuth();
        if (authCheck) {
            setLoading(false);
        }
    }, [navigate]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return isAuthenticated && isAdmin ? children : null;
};

export default AdminRoutes
