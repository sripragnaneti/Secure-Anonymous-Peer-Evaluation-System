import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * ProtectedRoute component ensures that only authenticated users with 
 * correct roles can access specific views.
 * SECURITY: Server-side validation still required, as frontend routing 
 * can be bypassed.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading, role } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="full-center">
                <div className="glass" style={{ padding: '2rem' }}>Loading secure session...</div>
            </div>
        );
    }

    if (!user) {
        // Redirect to login if not authenticated
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
        // Redirect to Access Denied if user role is not authorized
        return <Navigate to="/access-denied" replace />;
    }

    return children;
};

export default ProtectedRoute;
