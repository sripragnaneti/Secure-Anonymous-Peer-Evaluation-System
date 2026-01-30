import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Shield, LogOut, User, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
    const { user, logout, role } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="nav-logo">
                <Shield size={24} />
                SecureEval
            </Link>

            <div className="nav-links">
                {user ? (
                    <>
                        <Link to={`/${(role || 'student').toLowerCase()}/dashboard`} className="nav-link">
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <LayoutDashboard size={18} /> Dashboard
                            </span>
                        </Link>

                        <div className="badge badge-admin" style={{ opacity: 0.8 }}>{role}</div>

                        <span className="nav-link" style={{ color: 'var(--text)', fontWeight: 600 }}>
                            {user.name}
                        </span>

                        <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                            <LogOut size={18} />
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="nav-link">Login</Link>
                        <Link to="/register" className="btn btn-primary">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
