import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AccessDenied = () => {
    const navigate = useNavigate();

    return (
        <div className="full-center">
            <div className="glass" style={{ padding: '3rem', textAlign: 'center', maxWidth: '500px' }}>
                <ShieldAlert size={64} style={{ color: 'var(--error)', marginBottom: '1.5rem' }} />
                <h1>Access Denied</h1>
                <p style={{ marginBottom: '2rem' }}>
                    You do not have the required permissions to view this secure resource.
                    Your attempt has been logged for security auditing.
                </p>
                <button onClick={() => navigate('/')} className="btn btn-primary" style={{ width: '100%' }}>
                    <ArrowLeft size={18} /> Return to Safety
                </button>
            </div>
        </div>
    );
};

export default AccessDenied;
