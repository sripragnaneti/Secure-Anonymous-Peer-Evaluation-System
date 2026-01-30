import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Timer, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

const OTPVerification = () => {
    const [otp, setOtp] = useState('');
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
    const [error, setError] = useState('');
    const { verifyOtp } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const userId = location.state?.userId;

    useEffect(() => {
        if (!userId) {
            navigate('/login');
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(timer);
    }, [userId, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (timeLeft === 0) {
            setError('Code has expired. Please login again.');
            return;
        }

        const result = await verifyOtp(userId, otp);
        if (result.success) {
            navigate('/');
        } else {
            setError(result.error);
        }
    };

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <div className="full-center">
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass auth-container"
            >
                <div className="form-header">
                    <div style={{ color: 'var(--primary)', marginBottom: '1rem' }}>
                        <ShieldCheck size={48} style={{ margin: '0 auto' }} />
                    </div>
                    <h1>Two-Factor Auth</h1>
                    <p>Enter the 6-digit verification code provided.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && (
                        <div className="glass" style={{ padding: '0.75rem', color: 'var(--error)', marginBottom: '1.5rem', borderColor: 'var(--error)' }}>
                            {error}
                        </div>
                    )}

                    <div className="input-group">
                        <input
                            type="text"
                            className="input-field"
                            style={{ textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem', fontWeight: 'bold' }}
                            placeholder="000000"
                            maxLength={6}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            required
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: timeLeft < 60 ? 'var(--error)' : 'var(--text-muted)' }}>
                        <Timer size={16} />
                        <span>{minutes}:{seconds < 10 ? `0${seconds}` : seconds} remaining</span>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                        Verify Code
                    </button>
                </form>

                <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                    <button className="btn btn-secondary" style={{ border: 'none', background: 'transparent' }}>
                        <RefreshCw size={16} /> Resend OTP
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default OTPVerification;
