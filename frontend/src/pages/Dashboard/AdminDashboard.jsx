import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, UserPlus, Database, Activity, Lock, Key } from 'lucide-react';

const AdminDashboard = () => {
    return (
        <div className="container">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <header style={{ marginBottom: '2rem' }}>
                    <h1>System Control Centre</h1>
                    <p>Administrator access for user management and security audits.</p>
                </header>

                <div className="dashboard-grid">
                    <div className="glass stat-card">
                        <ShieldAlert style={{ color: 'var(--error)' }} />
                        <span className="stat-value">0</span>
                        <p>Security Alerts</p>
                    </div>
                    <div className="glass stat-card">
                        <Database style={{ color: 'var(--primary)' }} />
                        <span className="stat-value">1.2 GB</span>
                        <p>Storage Used</p>
                    </div>
                    <div className="glass stat-card">
                        <Activity style={{ color: 'var(--success)' }} />
                        <span className="stat-value">99.9%</span>
                        <p>System Uptime</p>
                    </div>
                </div>

                <div className="dashboard-grid" style={{ marginTop: '3rem' }}>
                    <div className="glass" style={{ padding: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <UserPlus /> User Control
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>Approve Faculty Registrations</button>
                            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>Reset Student MFA</button>
                            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>Modify Access Control List (ACL)</button>
                        </div>
                    </div>

                    <div className="glass" style={{ padding: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Lock /> Security Audit
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>View System Logs</button>
                            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>Rotate Encryption Keys</button>
                            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>Anonymization Integrity Check</button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminDashboard;
